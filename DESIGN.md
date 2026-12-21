# Design

Matre Munch, Classic & Clean. The source of truth for values is `src/app/globals.css`; the client-facing version is the `/brand` page.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--roast` | #1B140F | Text on light; dark grounds; the pack |
| `--roast-2` | #2A2019 | Raised dark: the shelf board |
| `--ivory` | #FBF8F2 | Page ground; text on dark |
| `--parchment` | #F2EBDD | Second light ground |
| `--brass` | #C29A5F | Buttons on dark (roast text), rules, seal. Never text on light. |
| `--brass-deep` | #86622F | Brass for text and icons on light (5.2:1 on ivory) |
| `--honey` | #E8C48A | Highlight text on dark (11:1 on roast) |
| `--muted` | #564A3F | Secondary text on light (8.3:1 on ivory) |
| `--c-atta` | #9A5B26 | Jaggery: atta biscuits |
| `--c-ragi` | #7A3A2B | Ragi: ragi chips |
| `--c-makhana` | #56684E | Lotus: makhana |
| `--c-namkeen` | #C28A1C | Haldi: namkeen. Takes roast text, never ivory. |

Proportion: about 55% ivory and parchment, 30% roast, 10% brass and honey, 5% product colour.

## Type

- Fraunces for headlines, product names and prices: weight 600, SOFT 50, WONK off, optical sizing automatic (18 to 72). Italic for one word per headline at most, in brass deep (light) or honey (dark).
- Libre Franklin for everything else. Body 17px (1.0625rem) / 1.6; labels 14px semibold capitals at 0.1em.
- Tracking tightens as size grows: display −0.025em, heading −0.02em, subhead and other serif text −0.01em, body 0, small capitals +0.08 to +0.12em.
- Scale: display clamp(2.625rem, 5.2vw, 4.75rem)/1.02, heading clamp(2.125rem, 3.4vw, 3.25rem)/1.08, subhead 1.5rem/1.2.
- Both faces are self-hosted from `src/app/fonts`, trimmed by `scripts/brand/make-web-fonts.py` to Latin, Latin-1, typographic punctuation and ₹: about 87 KB for all three files. The weight and softness are fixed in the Fraunces files. Prices use tabular figures.

## Logo

Wordmark, lockup (wordmark, brass rule with a diamond, "INDIAN SNACKS") and seal (ring text "MATRE MUNCH" / "INDIAN SNACKS", MM monogram). Generated from Fraunces 600 and Libre Franklin 700 outlines by `scripts/brand/make_logo.py`. Clear space: the height of the capital M. Minimum size: wordmark 96 px, seal 32 px.

## Components

- Buttons: square (2 px radius), Libre Franklin semibold capitals, 56 px tall (44 small). Brass on dark, roast on light.
- Cards: white, 1 px line, 4 px top border in the product colour.
- Pack picker: radio cards; selected state is a 2 px border (brass on dark, roast on light).
- House rules: numbered rows with a line icon on the right; "no" icons carry one diagonal strike.

## Motion

200 ms `cubic-bezier(0.23, 1, 0.32, 1)`. Buttons press to `scale(.97)`; cards lift 2 px; card photos zoom to 1.03; underlines draw. Hover only under `(hover: hover) and (pointer: fine)`. No scroll-linked motion. Reduced motion stills everything.

## Layout

One section per screen. A fixed header (76 px; 68 under 1024, 60 under 640) holds the wordmark, the product links, Get now and, under 1024, the menu button. Every section is one screen tall (two for the close on a phone), padded 120 px above and 72 below (96 and 48 on a phone). Content is sized to fit that screen at the common sizes (1440×900 down to 390×844); on a shorter screen (a small phone, a phone on its side, a short laptop) the section grows rather than clip or spill, so nothing is ever out of reach. Each section has one `.wrap`, its h2 first and top-aligned; sections are told apart by a change of ground, never a rule.

Content width 1280 px, side margins 80 px (48 from 640 to 1023, 24 under 640). A 12-column grid with 24 px gutters; splits put the words in columns 1 to 6 and the picture from column 7, top-aligned. The hero is the first screen alone (`hero--photo`, the layout kit's photo hero; product pages add `hero--detail`): the photograph a full-bleed layer under a roast shade, the words on the left. The page ends on `footer.closing`: the last ask (the signup, or on a coming-soon page the atta biscuits) on the left, the photographs and the links on the right.

## Photography

Dark worn wood or stone, one warm side light, close crops, steel and brass props, hands only. No white backgrounds, filters or fake steam.
