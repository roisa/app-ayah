# Mo Ice Cream Drop

One-tap ice cream stacking game. Play: https://roisa.github.io/app-ayah/MoIceCreamDrop/

- A scoop slides in from the left or right. Tap to drop it onto the cone.
- Off-centre scoops make the tower lean and sway; when the balance meter reaches red the tower tips over. A scoop that misses the tower costs one of three hearts.
- A dead-centre drop is a perfect: more points and a combo. Three perfects in a row pull the tower back toward the centre. Gold scoops score double. Scoops get faster as the tower grows.
- One file, `index.html`. Everything is drawn in code on a canvas (scoops, cone, shop, cat and bunny); there are no image files apart from `icons/` and the landing-page cover `home/moicecream.webp`, which were rendered from the same drawing code.
- Starts with **Bismillah**, praises perfect drops with **MashaAllah / SubhanAllah / Barakallahu fik / Allahu Akbar**, ends with **Alhamdulillah**. `prayer.js` is the shared prayer pause (same `nur:settings` / `nur:prayed` storage as the other Mo games); the game freezes while `MoPrayer.locked` is true.
- English only. Portrait. Sound is synthesised in the browser. The best score is saved on the device (`mo-icecream.v1`).
