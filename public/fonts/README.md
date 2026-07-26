# Brand font — Rilvan

The app name ("Sogeking") is styled to use **Rilvan**, the swash serif font
from your screenshot. It's a licensed/commercial display font, so it isn't
bundled in this repo — you'll need to add the font files yourself:

1. Get `Rilvan` (the .woff2/.woff/.ttf files) from wherever you licensed it.
2. Drop the files in this folder, named exactly:
   - `Rilvan-Regular.woff2`
   - `Rilvan-Regular.woff`
   (only .woff2 is required — .woff is just an older-browser fallback)
3. Reload the app. The `@font-face` rule in `src/index.css` already points
   here, so it'll pick the files up automatically.

Until the real files are added, the app falls back to **Playfair Display**
(a free Google Font) so the brand name still looks like a bold swash serif
in the meantime.
