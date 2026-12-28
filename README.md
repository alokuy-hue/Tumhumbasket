# TUM HUM basket

Pure veg grocery store in Ludhiana. Same day delivery, WhatsApp ordering.

Live site is served from this repository via GitHub Pages.

## Auto-update (har deploy par)

Plain link hamesha latest khulta hai — customer ko `?v=` wala link
kabhi mat bhejo. Har deploy par ye chaar ek saath badhao:
`APP_VERSION` (index.html), `version.json`, SW cache naam
(`thb-vX-Y`, sw.js), aur `assets.js?v=` (index.html + sw.js shell).
Site khud version.json check karke purana cache saaf karke
ek baar reload ho jati hai.

Admin panel is NOT deployed here — owner runs it as a local .html file. Do not add admin.html to this repo.
