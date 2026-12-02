# Sensory Friendly Chrome Extension

A Manifest V3 Chrome extension with a one-click Comfort Mode and individual controls for reduced motion, color saturation, brightness, font size, and reduced visual clutter.

## How the two modes work
- **Comfort Mode** applies a preset: reduced motion ON, saturation 80%, brightness 90%, font size 120%, clutter reduction ON.
- **Custom controls** can be adjusted individually. Changing any control exits the Comfort Mode preset while retaining your chosen values.
- **Reset Settings** returns everything to defaults (100% for sliders, both toggles OFF).
- The dark vertical tick on each slider marks **100%**, making values above/below normal easy to identify.
- Preferences are saved with `chrome.storage.local` and update pages when changed.

## Limitations for HCI testing
- Color filters affect the whole rendered page, including images; they do not intelligently recolor each component.
- Root font scaling works best on websites using rem-based typography; sites with fixed pixel sizes may not scale.
- Motion reduction handles CSS animations/transitions, Web Animations API animations, SVG animations, and pauses HTML videos; it cannot reliably freeze GIFs, canvas animations, or animations in every embedded frame.
- Clutter reduction hides common advertisement, promotional popup, newsletter, chat launcher, and cookie banner elements using targeted selectors. It cannot identify every site-specific distraction. Hiding cookie banners may prevent access to consent choices on some sites; disable clutter reduction when necessary.
- Chrome internal pages and Chrome Web Store pages cannot be modified by content scripts.
- Changing settings in the popup affects all ordinary websites, not just the current tab.

## Test plan
Check the Comfort Mode toggle, each slider below/at/above 100%, each switch, Reset Settings, persistence after closing/reopening popup, and reversibility on at least three different websites. Check keyboard navigation and whether essential site controls remain visible.

## Troubleshooting
After updating the extension, click Reload on `chrome://extensions` and refresh any already-open website tabs. Test on regular HTTP/HTTPS pages, not Chrome internal pages. Motion reduction cannot stop animated GIFs or canvas-based movement reliably, and clutter reduction varies by site.
