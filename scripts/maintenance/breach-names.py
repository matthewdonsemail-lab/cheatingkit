'''Makes src/breach/data/breaches.json, the list people search on BreachKit's Our data page: the name of each breach we know, when it was
and what kind of details leaked. Facts about breaches only, no record of anybody.

    python scripts/maintenance/breach-names.py <BreachKit checkout> [<a saved copy of https://haveibeenpwned.com/api/v3/breaches> <a folder of its logos>]

The logos are the ones Have I Been Pwned shows beside each breach. They are drawn again in the page's own four inks, on one sheet, so that
looking through the list asks nobody else for a picture and tells nobody what was looked for.

known: [name, its website, month, kinds], the newest first. A 1 at the end: only a post on a forum says so (actor.db), no public list does. Then the place of its logo in breachLogos.png, when there is one. cit0day: one collection of many small sites, by the kinds that leaked.
'''
import json, pathlib, re, sqlite3, sys, tempfile, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

root, here = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parents[2]
SAME = [('hashed_password|password', 'passwords'), ('email', 'email addresses'), ('username', 'usernames'), ('name', 'names'), ('ip', 'IP addresses'), ('phone', 'phone numbers'), ('address', 'physical addresses'),
        ('birthdate|dob', 'dates of birth'), ('license_plate|vin', 'number plates'), ('url', 'websites'), ('cryptocurrency', 'crypto addresses')]
FIRST = ('passwords', 'passport numbers', 'government issued IDs', 'credit cards', 'bank account numbers', 'private messages')      # what matters most is said first

LOGOS = 'https://logos.haveibeenpwned.com/'
NO_LOGO = ('List.png', 'Malware.png', 'Email.png', 'RealDudesInc.png', 'TroyHunt.png')     # stand-ins for many breaches, and photos of people
WIDE, HIGH, ACROSS = 96, 48, 24                     # one logo, and how many are in a row of the sheet. BreachSearch.jsx and breachSite.css count on these
INKS = [12, 12, 12, 45, 79, 135, 91, 155, 255, 250, 250, 250]     # nothing, dark blue, the accent, paper
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32


def tint(path):
    '''A logo in the four inks. What it is mostly made of is one ink and what stands out from it another, whatever its own colours were.'''
    image = Image.open(path).convert('RGBA')
    image = image.crop(image.getchannel('A').point(lambda a: 255 * (a > 40)).getbbox())
    a = np.asarray(image).astype(float) / 255
    clear, colour = a[..., 3], a[..., :3]
    on = clear > (0.6 if (clear > 0.6).any() else 0.15)
    code = (colour[on] * 7).round().astype(int) @ np.array([64, 8, 1])
    main = colour[on][code == np.bincount(code).argmax()].mean(0)
    far = np.sqrt(((colour - main) ** 2).sum(-1) / 3)
    far = (far / max(0.25, np.percentile(far[on], 97))).clip(0, 1)
    tone = clear * (1 - far * 0.62)
    if on.mean() > 0.7:                            # it stands on a box or a disc: take that away and keep what is on it
        tall, wide = clear.shape
        y, x = np.ogrid[:tall, :wide]
        rim = on & (np.maximum(abs(x / wide - 0.5) * 2, abs(y / tall - 0.5) * 2) > 0.9)
        code = (colour * 7).round().astype(int) @ np.array([64, 8, 1])
        ground = np.median(colour[rim & (code == np.bincount(code[rim]).argmax())], axis=0)
        away = np.sqrt(((colour - ground) ** 2).sum(-1) / 3)
        mark = clear * ((away / max(0.2, np.percentile(away[on], 98)) - 0.3) / 0.45).clip(0, 1)
        if 0.03 < (mark > 0.5).mean() < 0.8:
            box = Image.fromarray((mark > 0.4).astype('uint8') * 255).getbbox()
            tone, image = mark[box[1]:box[3], box[0]:box[2]], image.crop(box)
            if tone.mean() > 0.9:
                return np.zeros((HIGH, WIDE), 'uint8')         # a flag's stripe says nothing: its first letter does
    scale = min(WIDE / image.width, HIGH / image.height)
    size = max(1, round(image.width * scale)), max(1, round(image.height * scale))
    level = np.asarray(Image.fromarray((tone * 255).astype('uint8')).resize(size, Image.BOX if scale < 1 else Image.LANCZOS)) / 85
    dots = np.tile(BAYER, (HIGH // 4, WIDE // 4))[:size[1], :size[0]]
    out = np.zeros((HIGH, WIDE), 'uint8')
    top = (HIGH - size[1]) // 2
    out[top:top + size[1], :size[0]] = (np.floor(level) + ((level % 1 - 0.5) * 1.5 + 0.5 > dots)).clip(0, 3)
    return out


def saved(link, folder):
    to = folder / urllib.parse.unquote(link.rsplit('/', 1)[1]).replace('/', '').replace('\\', '')
    if not to.exists():
        to.write_bytes(urllib.request.urlopen(urllib.request.Request(link, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read(2_000_000))
    return to


def rows(name, text):
    con = sqlite3.connect(f"file:{(root / 'data' / name).as_posix()}?mode=ro", uri=True)
    return con.execute(text).fetchall()


def kinds(text):
    all_ = [k.strip() for k in text.split(',') if k.strip()]
    # one list writes email or name_first, the other Email addresses
    said = lambda k: next((word for start, word in SAME if re.match(f'({start})(_|$)', k)), k if re.match('[A-Z]{2}', k) else k[:1].lower() + k[1:]).replace('_', ' ')
    fix = {'ip addresses': 'IP addresses', 'full names': 'names', 'email addresess': 'email addresses'}
    all_ = [fix.get(k, k) for k in map(said, all_)]
    return sorted(dict.fromkeys(all_), key=lambda k: (FIRST.index(k) if k in FIRST else 9))


def key(name):
    return re.sub('[^a-z0-9]', '', re.sub(r'\.(com|net|org)$', '', name.lower()))


if len(sys.argv) > 2:
    public = json.loads(pathlib.Path(sys.argv[2]).read_text(encoding='utf-8'))
else:
    public = json.load(urllib.request.urlopen(urllib.request.Request('https://haveibeenpwned.com/api/v3/breaches', headers={'User-Agent': 'Mozilla/5.0'}), timeout=60))
known, logo_of = {}, {}
for b in public:
    if not b['IsFabricated']:
        if b['LogoPath'].startswith(LOGOS) and b['LogoPath'].rsplit('/', 1)[1] not in NO_LOGO:
            logo_of.setdefault(key(b['Title']), b['LogoPath'])
        known[key(b['Title'])] = known.get(key(b['Title'])) or [b['Title'], b['Domain'], b['BreachDate'][:7], kinds(','.join(b['DataClasses']))]
seen = set(known) | {key(b['Name']) for b in public} | {key(b['Domain']) for b in public if b['Domain']}
many = {}
for name, group, when, fields in rows('dehashedWells.db', 'SELECT name, collection, breachDate, dataFields FROM wells ORDER BY name'):
    if group == 'Cit0day':
        many.setdefault(', '.join(kinds(fields)), set()).add(re.sub(r' \(Cit0day\)$', '', name).strip().lower())
    elif key(name) not in seen:
        seen.add(key(name))
        known[key(name)] = [name, '', '' if when < '1990' else when[:7], kinds(fields)]        # 1900 is how that list says that it does not know
for name, when, fields in rows('past4mWells.db', 'SELECT name, breachDate, dataClasses FROM wells'):
    if key(name) not in seen:
        known[key(name)] = [name, '', when[:7], kinds(fields)]
posts = rows('actor.db', "SELECT company, website, breachedAt, dataKinds FROM breachPosts WHERE known = 'unlisted' AND kind = 'database' AND dataKinds <> '' ORDER BY id")
for name, site, when, fields in posts:
    if key(name) not in seen and key(site or name) not in seen:
        seen |= {key(name), key(site or name)}
        known['post ' + key(name)] = [name, site or '', (when or '')[:7], kinds(fields), 1]
listed = sorted(known.values(), key=lambda b: (b[2], b[0].lower()), reverse=True)
links = list(dict.fromkeys(logo_of[key(b[0])] for b in listed if key(b[0]) in logo_of))
folder = pathlib.Path(sys.argv[3] if len(sys.argv) > 3 else tempfile.mkdtemp())
with ThreadPoolExecutor(8) as pool:
    files = list(pool.map(lambda link: saved(link, folder), links))
sheet = np.zeros((-(-len(files) // ACROSS) * HIGH, ACROSS * WIDE), 'uint8')
place = {}
for file, link in zip(files, links):
    one = tint(file)
    if one.any():
        n = place[link] = len(place)
        sheet[n // ACROSS * HIGH:(n // ACROSS + 1) * HIGH, n % ACROSS * WIDE:(n % ACROSS + 1) * WIDE] = one
picture = Image.fromarray(sheet, 'P')
picture.putpalette(INKS)
picture.save(here / 'src/breach/data/breachLogos.png', bits=2, optimize=True)
for b in listed:
    if logo_of.get(key(b[0])) in place and len(b) == 4:
        b += [0, place[logo_of[key(b[0])]]]
out = {'known': [[n, d, w, ', '.join(k), *said] for n, d, w, k, *said in listed], 'cit0day': {k: ' '.join(sorted(n for n in v if ' ' not in n and re.search('[a-z]', n))) for k, v in sorted(many.items())}}
to = here / 'src/breach/data/breaches.json'
to.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8', newline='\n')
print(len(place), 'logos,', (here / 'src/breach/data/breachLogos.png').stat().st_size // 1024, 'KB')
print(len(listed), 'known,', sum(len(b) == 5 for b in listed), 'of them only from a post,', sum(len(v.split()) for v in out['cit0day'].values()), 'in Cit0day,', to.stat().st_size // 1024, 'KB')
