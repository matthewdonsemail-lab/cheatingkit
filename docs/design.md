# How the sites look

cheatingkit.com, CyberKit and BreachKit share one design. Only the accent changes: green, orange or blue. The box under "How we read a file" is the reference for everything below.

## Colours

| Part | Colour |
| --- | --- |
| Page | `#0c0c0c` (`--ink`) |
| A box's header | `#1f1f1f` |
| A box's panel, where the words go | `#171717` (`--panel`) |
| Lines between them | `#303030`, 1px |
| Words | `#fafafa` (`--paper`), labels `#aeaeae` (`--soft`) |
| Filled tint | `--accent-dim` |

The accent is for what matters right now: the current row, a tick, a highlighted phrase. It never fills a card's header or side.

## Cards over a scene

`SceneCards.jsx`, `.scene-card`

- One grey, `#1f1f1f`, runs along the top behind the title and down the left side for the full height.
- The words sit in the bottom right on `--panel`, with a 1px line between the two.
- Behind the words, even steps of the accent climb to the bottom right (`Steps.jsx`). The strongest is 14%, so the words stay readable. No patchy noise behind words.
- A mark slides to the row the picture is on: a 3px accent line with a 24% accent tint. It keeps a gap inside the panel and never touches the card's edge.
- A result arrives the way the bento covers a key: a bar of the accent wipes over it and off again.
- The title fades up once. Cards don't bounce, scale or zoom, and there's no strip of dots or square beside the title.

## Words in the scroll scenes

Each step has one `==highlight==`, on the few words that matter most. It wipes across from the left when its step comes up, and it's already in place for anyone who prefers reduced motion.

## Boxes above a title

`.pill`

Filled with `--accent-dim` and the same steps. Never just an outline.

## Scrolling cards

`StackCards.jsx`, `.stack`

The header is `--accent-dim`. The drifting squares are large and at full strength on the right, and fade out before they reach the words.

## Link previews

`npm run previews` takes them from the top of each built site, so run it again when a hero changes. Raise the `?v=` number in the three `index.html` files so apps fetch the new picture.

## Phones

- A card shows one row at a time and sits under the picture.
- A short swipe has to move the steps. Nothing may pull the page back to where the swipe began.

## Pricing hero & plan cards

See [`pricing-design.md`](./pricing-design.md) for the two-column `/pricing/` hero layout, in-card animated `<mark>` tags, standalone price typography, centered card-pair fine print, and the `<Backers accent />` orange slab variant.
