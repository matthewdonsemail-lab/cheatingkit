'''Makes src/breach/data/breaches.json, the list people search on BreachKit's Our data page: the name of each breach we know, when it was
and what kind of details leaked. Facts about breaches only, no record of anybody.

    python scripts/maintenance/breach-names.py <BreachKit checkout> [<a saved copy of https://haveibeenpwned.com/api/v3/breaches>]

known: [name, its website, month, kinds], the newest first. A 1 at the end: only a post on a forum says so (actor.db), no public list does. cit0day: one collection of many small sites, by the kinds that leaked.
'''
import json, pathlib, re, sqlite3, sys, urllib.request

root, here = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parents[2]
SAME = [('hashed_password|password', 'passwords'), ('email', 'email addresses'), ('username', 'usernames'), ('name', 'names'), ('ip', 'IP addresses'), ('phone', 'phone numbers'), ('address', 'physical addresses'),
        ('birthdate|dob', 'dates of birth'), ('license_plate|vin', 'number plates'), ('url', 'websites'), ('cryptocurrency', 'crypto addresses')]
FIRST = ('passwords', 'passport numbers', 'government issued IDs', 'credit cards', 'bank account numbers', 'private messages')      # what matters most is said first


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
known, names = {}, []
for b in public:
    if not b['IsFabricated']:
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
out = {'known': [[n, d, w, ', '.join(k), *said] for n, d, w, k, *said in listed], 'cit0day': {k: ' '.join(sorted(n for n in v if ' ' not in n and re.search('[a-z]', n))) for k, v in sorted(many.items())}}
to = here / 'src/breach/data/breaches.json'
to.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8', newline='\n')
print(len(listed), 'known,', sum(len(b) > 4 for b in listed), 'of them only from a post,', sum(len(v.split()) for v in out['cit0day'].values()), 'in Cit0day,', to.stat().st_size // 1024, 'KB')
