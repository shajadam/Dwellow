# Maati & Moon: website design showcase video

A 46-second vertical (9:16, 1080×1920, 30 fps) social video that shows off the design of
[maatiandmoon.in](https://maatiandmoon.in/). It works for Instagram Reels, Stories, YouTube Shorts,
TikTok and WhatsApp Status.

**Video:** `maatiandmoon-website-showcase-9x16.mp4`
**Cover frame:** `cover.jpg`

Every website image in the video is a real screenshot of the live site. The screenshots are in
`assets/shots/` and were taken with the scripts in `scripts/`. The brand fonts (Cormorant,
Montserrat), the gold `#c9a96e` and the logo all come from the site itself.

## Storyboard

| Time | Scene | What it shows |
|---|---|---|
| 0–4s | Intro | Logo mark, "Maati & Moon" reveal, "Metaphysical Supply House" and the URL over a starry sky with a moon and a shooting star |
| 4–9s | 01 · Landing & Hero | The starry intro page, a click on **Shop Online**, then all 4 hero slides |
| 9–15s | 02 · Homepage | The window grows and scrolls the whole homepage: hero, brand story, 13 collection tiles, featured products, Instagram gallery, newsletter, footer |
| 15–19.5s | 03 · Navigation | The cursor opens the **mega menu** and hovers Healing Crystals (image preview and sub-categories), then the view zooms in |
| 19.5–24s | 04 · Live Search | The search overlay opens, "amethyst" is typed, and live results with photos and prices appear |
| 24–29s | 05 · Product & Cart | Product page with trust badges highlighted, **Add to Cart**, then the cart's promo code field and **Secure Checkout** |
| 29–38s | 06 · Responsive | Desktop, tablet and mobile together, a phone scrolling the mobile homepage, then the mobile menu, product page and cart |
| 38–41.5s | 07 · Built-in Features | 8 cards: WhatsApp, Instagram, Lunar Updates newsletter, payments (UPI, RuPay, Visa, Mastercard, PayPal, COD), Visit Us on Maps, ambient sound, accounts and cart, Shop by Intention |
| 41.5–46.5s | Outro | "Step into the sanctuary", the **maatiandmoon.in** button, @maati_and_moon, and "Designed & developed by BizSquare" (the credit shown in the site's footer) |

All text stays inside the area the Reels and Shorts buttons and captions don't cover.

## Suggested post copy

**Instagram / Facebook**

> Sacred Earth, Lunar Light, now in a sanctuary you can browse from anywhere. ✨🌙
>
> A peek inside maatiandmoon.in: a starry landing page, a mega menu for every intention,
> search that answers as you type, and a store that feels just as magical on your phone.
>
> Step in → maatiandmoon.in
>
> #maatiandmoon #websitedesign #webdesign #shopifydesign #ecommercedesign #uidesign
> #responsivedesign #crystalshop #metaphysicalshop #spiritualstore #kerala #kochi

**LinkedIn (portfolio or case-study post)**

> Website showcase: Maati & Moon, a metaphysical supply house.
> Highlights: a cinematic animated intro, a 4-slide hero, a mega menu across 13 collections with
> visual previews, live predictive search, product pages built for trust (badges, Buy it now,
> promo codes, secure checkout), and fully responsive layouts for desktop, tablet and mobile.
> Live at maatiandmoon.in

## Notes

- **Sound:** the video has no audio track, on purpose. Add a trending track inside Instagram or
  TikTok when you post. That usually helps reach more than baked-in music does.
- **Cover:** pick a frame around 0:03 (logo) or 0:44 (outro) in the app, or upload `cover.jpg`.

## Re-rendering

You need Node with Playwright and Chromium, plus ffmpeg.

```bash
node scripts/capture.cjs            # full-page + viewport screenshots (desktop / tablet / mobile)
node scripts/capture-features.cjs   # mega menu, search, hero slides, cart, mobile menu
node scripts/render.cjs             # -> maatiandmoon-website-showcase-9x16.mp4
node scripts/render.cjs --stills 5,12,22   # PNG stills for review
```

To preview a single moment, open `video.html?t=12.5` in Chrome. The whole timeline (scene times,
captions, chips, zooms, cursor paths) lives in `video.html`.
