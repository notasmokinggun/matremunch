---
target: home page
total_score: 22
max_score: 32
na_heuristics: 7,10
p0_count: 0
p1_count: 1
target_identity: "file:/Users/uditgandhi_1/Library/Application Support/Claude/scratch-workspaces/e32af31f-5abb-480b-937e-147a4e347797/052a60b9-c667-465b-ba2d-f87e85083274/scratch-2026-12-21-3dc1ab/matre-munch/src/app/page.tsx"
target_fingerprint: "sha256:6bb15d6e6df87e578fde3deedcfd481d96381d96fb82c5b9d5f27bef41ea267b"
target_path: /Users/uditgandhi_1/Library/Application Support/Claude/scratch-workspaces/e32af31f-5abb-480b-937e-147a4e347797/052a60b9-c667-465b-ba2d-f87e85083274/scratch-2026-12-21-3dc1ab/matre-munch/src/app/page.tsx
timestamp: 2026-12-21T17-31-44Z
slug: src-app-page-tsx
---
Method: dual-agent (A: a704f964eacba092e · B: aa5e366772a8239b3). Scored against current source (dev :3217); the :3218 build (22:43) predates fixes to email-wipe, menu overlap and focus colour.

## Design Health Score: home `/` 22/32 (69%, Acceptable); 7 and 10 n/a (Persuade)
| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 3 | Checkout unavailability only revealed after clicking Get now |
| 2 | Match real world | 3 | "A roast pouch, an ivory label" uses internal token names (page.tsx:168) |
| 3 | User control | 3 | "Leave your email" jumps ~4,000 px and drops the chosen pack |
| 4 | Consistency | 2 | Header "Get now" links to /atta-biscuits#buy; hero "Get now" shows the not-ready note |
| 5 | Error prevention | 3 | Unticking every snack silently subscribes to all three (actions.ts:40) |
| 6 | Recognition | 3 | Fallback form does not reflect pack or intent |
| 7 | Flexibility | n/a | Persuade |
| 8 | Aesthetic/minimalist | 2 | Claim triad repeated ~5x; ~1,500 px of repetition on a 375 px phone |
| 9 | Error recovery | 3 | Email now preserved on error (fixed after build) |
| 10 | Help | n/a | Persuade; no contact route (contactEmail empty) |

/atta-biscuits 23/32 (72%). /ragi-chips 23/32 (72%).

## Design specificity
Brand moments authored (drawn pack shelf, full-width lockup + seal, customer vocabulary, Fraunces SOFT + honey italic). Commerce scaffolding generic (photo hero, icon cards, Shopify-style product page). Shelf, the best proof of "a range", sits 3/4 down. Detector CLI: 0 findings. Overlay: placeholder low-contrast x2, stragglers x9, /brand line-length x2; cream-palette and italic-serif-display are the pinned brief.

## Priority issues
- [P1] Get now fallback dead-ends: BuyBox.tsx:126 links to /#next ("Be first to try the next snack", other snacks pre-ticked) or #notify ~2,000 px below; pack/qty lost. Fix: render NotifyForm inline in the BuyBox on not-ready (source "checkout", hidden pack/qty, interest atta-biscuits, doneText about biscuit ordering), focus the input.
- [P2] Mobile not-ready note squeezed to 157 px / 5 lines: .buy--hero grid at <=560px (globals.css:1754-1767) gives .buy__note no grid-column. Fix: `.buy--hero .buy__note { grid-column: 1 / -1; }`.
- [P2] Dark signup focus indicator ~2.9:1 border, ~1.9:1 halo (globals.css:1202). Fix: `.notify--dark .notify__input:focus { border-color: var(--brass); box-shadow: 0 0 0 3px rgba(194,154,95,.6); }`.
- [P2] Repetition: hero band (page.tsx:43-58) + section 2 restate the lede. Fix: drop the band or merge section 2 with house rules.
- [P2] Header CTA "Get now" (SiteHeader.tsx:61) behaves differently from hero Get now; reads as "get this snack" on coming-soon pages. Fix: "Shop atta biscuits".

## Persona red flags
Jordan: "being switched on" with no timeframe; lands on a form about other snacks; no contact route. Riley: untick all = subscribed to all; header vs hero Get now differ. Casey: note wraps 5 lines; fallback jumps ~4,100 px; hero photo below the first screen. Pack-reader parent: no ingredient/nutrition panel (client-undecided), 1 kg value not shown on home.

## Minor
01/02/03 on house rules carries no sequence (page.tsx:144); hero band facts are h2s; no text-wrap: pretty (9 stragglers); placeholder #8a7c6f 4.04:1 (globals.css:1199-1200); jaggery icon reads as a box.
