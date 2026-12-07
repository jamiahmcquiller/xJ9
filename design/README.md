# xJ9 design system
Shared by the public site and available for Defense Terminal. The public site uses these tokens directly; do not fork a second palette.

## Files
- `design/tokens.css`: semantic surfaces, foregrounds, accessible accents, alert colors, focus, spacing, typography, motion and minimum touch target. Device light/dark and reduced-motion preferences are automatic.
- `design/components.css`: install after tokens. Includes heading, button (solid/outline), panel, form input, status and icon styles.
- `design/icons.svg`: reusable stroke sprite: search, arrow, external, shield, radar, globe, layers, chat, menu, close, document and code. Use `<svg class="xj9-icon" aria-hidden="true"><use href="design/icons.svg#shield"></use></svg>`. Label any interactive button independently of its icon. Serve the sprite from the same origin.
- `assets/logo.png` and `assets/logo-dark.png`: approved orbital wordmark for light/dark backgrounds. Keep proportions and native artwork intact. Use a picture source for device dark mode, and give linked logos destination-specific accessible text.
- `assets/unbounded-900.woff2`: Unbounded 900 for display headings, with its SIL OFL license in `assets/unbounded-OFL.txt`. Body: Arial/Helvetica. Technical readouts: system monospace.
- `assets/jenny-mark.svg`, `assets/jenny-neutral.svg`: original neutral assistant art, not a licensed television character.

Keep the two directories (`design/` and `assets/`) in this relative arrangement so the font URL resolves. Use semantic tokens rather than literal colors, use no smaller than 44 px for primary touch controls, preserve visible focus, and keep security meaning explicit in text rather than color alone. The app should own its layout; this kit is a shared visual vocabulary, not a terminal implementation.

Open `design/preview.html` through your development server for a reference across both device themes.
