# Matre Munch website

The launch site for Matre Munch. Atta biscuits are on sale now: 450 g for ₹235 and 1 kg for ₹405. Ragi chips, makhana and namkeen are coming soon. Built with Next.js 16 (App Router) as a static export on GitHub Pages. Checkout (Razorpay) and signups run as Firebase Cloud Functions in `functions/`, the same way as on Canvas Theory.

The look is **Classic & Clean**: dark roast, ivory and brass, Fraunces headlines and Libre Franklin text. The full identity is documented at `/brand`.

| Route | What it is |
|---|---|
| `/` | Home: launch hero with prices and Get now, what goes into the biscuit, the brand statement (lockup, seal and house rules), the pack shelf, then the close: the email signup beside the coming snacks, with the footer |
| `/atta-biscuits` | Product page: the photo with the pack picker (per-100 g prices), quantity and Get now, then what goes in, then the close |
| `/ragi-chips`, `/makhana`, `/namkeen` | Coming-soon pages: the photo with a signup preset to that snack, its pack design, the other snacks on the way, then a close that points to the atta biscuits |
| `/brand` | Brand guidelines: logo, colour, type, voice, photography, packaging, icons (not indexed, not in the nav) |
| `/credits` | Photo credits for the stock stand-ins |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

Both first run `scripts/images.mjs`, which resizes every photo in `public/images/` to WebP files in `public/images/w/` (not committed). `src/lib/image-loader.ts` points `next/image` at them.

## How it is hosted

- **The site:** every push to `main` runs `.github/workflows/pages.yml`, which builds `out/` and publishes it to GitHub Pages on the custom domain. Its settings are the repository's Actions **variables** (none are secret): `SITE_URL` (the live address), `FUNCTIONS_URL` and `CHECKOUT_OPEN`.
- **The backend:** `functions/` holds three Firebase Cloud Functions (region `asia-south1`):
  - `createOrder` prices the order from `functions/catalog.json` (never from the browser) and creates the Razorpay order.
  - `razorpayWebhook` checks Razorpay's signature and is the only thing that marks an order paid.
  - `subscribe` stores "tell me when it's on sale" signups.

  Orders and signups go to Firestore, which is closed to browsers (`firestore.rules`).

## Before you go live

1. **Deploy the backend.** It needs a Firebase project on the Blaze plan (Cloud Functions require billing) and the Matre Munch Razorpay keys, not Canvas Theory's:

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add            # pick the Matre Munch project; updates .firebaserc
   cd functions && npm install && cd ..
   firebase functions:secrets:set RAZORPAY_KEY_ID
   firebase functions:secrets:set RAZORPAY_KEY_SECRET
   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
   firebase deploy --only functions,firestore
   ```

   Then in Razorpay, add the webhook `https://asia-south1-<project-id>.cloudfunctions.net/razorpayWebhook` with the events `payment.captured`, `payment.failed` and `refund.processed`.
2. **Point the site at it.** Set the repository variable `FUNCTIONS_URL` to `https://asia-south1-<project-id>.cloudfunctions.net`. Signups work from the next deploy. Until it is set, development only logs signups and the live site tells visitors signups aren't on yet, so no email is lost silently.
3. **Open checkout.** Set `CHECKOUT_OPEN` to `true`. "Get now" then opens the order window (delivery details, then Razorpay). Until then it offers the email signup. Re-run the "Deploy site" workflow after changing a variable.
4. **Fill in the contacts.** Set `site.contactEmail` and `site.instagramUrl` in `src/config/site.ts`. The footer shows each one only once it is set.

Prices live in `functions/catalog.json`. The site and the checkout function both read them, so they can't drift apart. Delivery is not charged separately: the total is the pack price times the quantity.

## Where things live

| What | Where |
|---|---|
| Prices and pack sizes | `functions/catalog.json`, read by the site and by the checkout function |
| Products, coming-soon status | `products` in `src/config/site.ts`. The hero, product page, cards, menu and metadata all read from here. |
| The promise ("No maida · No palm oil · No preservatives") | `promise` in `src/config/site.ts` |
| Photos | `public/images/`, listed in `photos` in `src/config/site.ts` (path, alt text, size, credit, focus point) |
| Colours | Tokens at the top of `src/app/globals.css`. Each product has one colour (`--c-atta`, `--c-ragi`, `--c-makhana`, `--c-namkeen`). |
| Fonts | Self-hosted in `src/app/fonts` and loaded in `src/app/layout.tsx`: Fraunces semibold, half soft (upright and italic) and Libre Franklin 400 to 600, trimmed to the characters the site uses, `₹` included. To add characters, edit and re-run `scripts/brand/make-web-fonts.py` (it needs `pip install fonttools brotli`). |
| Logo | Generated from the real font outlines by `python3 scripts/brand/make_logo.py .`. It writes `public/brand/*.svg`, `src/app/icon.svg` and `src/components/logo-paths.ts`. |
| Pack design | `src/components/PackArt.tsx` (an SVG drawn in code) |

## Stand-ins and assumptions to confirm

- **Prices** are 5% under the average competitor price, from the research in `../direction-previews/pricing.md`. The 1 kg figure rests on only three listings.
- **The atta biscuit photo** is yours, but it is 1200 × 800, so it is enlarged in the full-screen hero, most of all on a portrait tablet. Send a bigger original (2400 px or more on the long side), drop it in as `public/images/atta-biscuit.jpg` and update its size in `photos` in `src/config/site.ts`.
- **Stock photos** stand in for atta, jaggery, ragi chips, makhana and namkeen. They are credited on `/credits`, and each file has its source written inside it. The ragi chips photo shows whole-grain chips, lighter in colour than real ragi; Unsplash has no real ragi chips.
- **Copy to confirm:**
  - "The full ingredient list and nutrition information are on the back of the pack."
  - "the same kind that makes your rotis" (about the atta).
  - The one-line descriptions: "Crisp chips made with ragi, the finger millet", "Puffed fox nuts, light and crunchy", and "A savoury namkeen for the chai-time plate".
- **Claims.** The only claims are the ones you confirmed: whole wheat atta, sweetened with jaggery, no maida, no palm oil, no preservatives. The three coming snacks carry the same no maida, no palm oil, no preservatives promise. Nothing else is claimed: no nutrition, certifications, stockists or launch dates.
- **The pack design** is a drawn direction for the printer to develop, not final artwork.
- **Brand copy on the home page is written by us, not the client:** "A snack house for the chai-time plate, the tiffin box and the four o'clock craving", "We make the snacks India already loves…" and the three house-rule lines. It makes no claims beyond the confirmed promise. Edit it in `src/app/page.tsx` (`houseRules` at the top).

## Notes for developers

- Hover effects only apply under `(hover: hover) and (pointer: fine)`. Buttons step up 1 px on hover and press to 97%. Everything rests under reduced motion.
- Layout: one section per screen (`main > section.screen`, then `footer.closing`). Each page renders its own `<main>` and `SiteFooter`, which takes `close="next"` (the signup) or `close="buy"` (the atta biscuits). Keep a section's content inside one screen at 1440×900, 1024×768, 820×1180, 768×1024 and 390×844; on shorter screens sections grow rather than clip. See `DESIGN.md`.
- `.impeccable/`, `PRODUCT.md` and `DESIGN.md` hold the design brief. They aren't part of the site.
