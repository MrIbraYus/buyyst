# Motion: research, decisions and results (2027-01-01)

Brief: the owner's `Buyyst-Storefront-Motion.md`.

## What was looked at
Standards (read through a fetch tool):
- https://web.dev/articles/vitals: LCP 2.5 s, INP 200 ms, CLS 0.1, at the 75th percentile of real visits.
- https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html: movement from interaction can be switched off.
- https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html: anything moving by itself for over 5 s can be paused.
- https://web.dev/articles/animations-guide: animate transform and opacity.
- https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API: same-page cross-fades; watch focus and announcements.
- https://baymard.com/blog/current-state-of-checkout-ux (partly read): buttons for quantities. Nothing about motion.
- Installed Next.js guide `node_modules/next/dist/docs/app/guides/view-transitions.md`.

Shops (home page only, at 375 px, in the built-in browser):
- https://www.jumia.com.gh/: search on top, banner slider with dots, 0.2 s transitions, sticky header.
- https://www.apple.com/store: swipe rows with scroll snapping, 0.24–0.4 s transitions.

These are observations of what the sites do. None of it is evidence that motion raises sales.

## Chosen
One timing source each: `--animate-*` in `app/globals.css` and `MOTION` in `lib/motion.ts`. No animation library.
- Press 150 ms; section rise 400 ms once, only for sections that start below the screen.
- Banner: loops endlessly (copies at each end), slides every 5 s and by swipe or arrow keys; waits on touch, hover, focus and off screen; off with reduced motion.
  No arrows, dots or pause button, at the owner's request (2027-01-01). WCAG 2.2.2 asks for a pause control on anything that moves by itself.
- Header logo row tucks away on phones while scrolling down; back-to-top after two screens.
- Product card: second picture on mouse hover only, downloaded on first hover.
- Product page: swipe, full screen (native dialog), dot flies to the cart, phone buy bar once the buttons have scrolled away.
- Cart: quantity pop, undo after removing.
- Page fade between shop pages (opacity only, not on the first page), theme cross-fade.

## Rejected
- Parallax on campaign art: it would move the artwork's own text and prices.
- Shared-element route morphs (`<ViewTransition>`): more moving parts for little gain; revisit later.
- Countdowns: there are no real deadlines to count to.
- A "recently viewed" shelf: not built; it is a feature rather than motion.

## Measured (production build on this computer, 375 px, no network throttling: lab figures only)
| Page | Before | After |
| --- | --- | --- |
| Home JavaScript | 192 KB | 195 KB |
| Home LCP | 0.44 s | 0.40 s |
| Home layout shift | 0 | 0 |
| Shop LCP | 2.3 s | 0.32 s (warm cache, not comparable) |

Home scrolled sideways on phones before (hidden card text inside swipe rows); no width from 320 to 1920 px does now.

## Not tested
Reduced-motion setting (the browser pane cannot emulate it), real touch swiping, a real phone, slow network,
INP or other field figures, signed-in account and checkout screens, Playwright journeys (not set up here).
