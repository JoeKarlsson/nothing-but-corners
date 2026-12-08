# Nothing But Corners design

How Nothing But Corners looks as built, for agents making visual changes. Update this file in the same commit as any visual change. There is no DECISIONS.md yet; if one is added, it outranks this file.

## Overview

The DVD screensaver, played straight: colored DVD Video logos drift across a black screen and every one lands in a corner, with cartoon squash, a screen flash, confetti and a cheer. The chrome is a dim TV on-screen display (a corner count and three line icons) that hides itself when the mouse is still. It is not a website layout: everything is one full-screen, non-scrolling stage. The about and 404 pages are plain single-column text on black.

## Colors

| Name | Hex | Role | Source |
| --- | --- | --- | --- |
| `--screen` | `#000` | Background of every page | `index.html` |
| `--osd` | `#d8d8d8` | On-screen display text and icons, focus rings, body text on about/404 | `index.html`, `about.html`, `404.html` |
| White | `#fff` / `#ffffff` | Headings and links on about/404; one of the logo colors; energy-ball core | `about.html`, `404.html`, `index.html` |
| Logo colors | `#ff4fd8` pink, `#ff8a1f` orange, `#ffe600` yellow, `#00e5ff` cyan, `#39ff6a` green, `#ff2b2b` red, `#ffffff` white | Each logo's color; changes on every corner, never repeating back to back; banner text steps through the first five | `index.html` (`COLORS`) |
| Impact frames | pairs of black with white, pink, yellow, cyan or red | Flat two-color full-screen frames on the rare big events | `index.html` (`BOUNCE_IMPACTS`, `FINAL_IMPACT`, `LEVIATHAN_IMPACT`) |
| Energy ball | aura `#ff4fd8`, ring `#ffe600`, core `#ffffff` | The overload event | `index.html` (`KI`) |
| Explosion dome | `#ff2b2b`, `#ff8a1f`, `#ff4fd8`, `#ffe600`, `#ffffff` from outside in | The overload finale | `index.html` (`DOME_LAYERS`) |
| Favicon | `#ff4fd8` on `#000` | DVD mark | `favicon.svg` |

The chrome is grey on black only; all color belongs to the logos and the hit effects. Pink `#ff4fd8` is the brand color (favicon, README badge).

## Typography

| Role | Font | Size | Weight | Line height | Where |
| --- | --- | --- | --- | --- | --- |
| On-screen display (count) | Helvetica, Arial | 15px | 400 | 1.2 | `#osd`, `index.html` |
| Corner banner | Archivo Black, fallback Arial Black | `clamp(64px, 15vw, 220px)` | 400 (the face is black) | 1 | `#banner`, `index.html` |
| Logo "DVD" | Archivo Black, 66 units, squeezed to 176 units wide, skewed -15deg | in a 200x100 SVG | 400 | n/a | `#logo-template`, `index.html` |
| Logo "VIDEO" | Helvetica, Arial, 15 units, letter spacing 5 | knocked out of the disc | 700 | n/a | `#disc-cutout`, `index.html` |
| About/404 body | Helvetica, Arial | 18px | 400 | 1.6 | `about.html`, `404.html` |
| About/404 headings | Archivo Black | h1 2.4rem, h2 1.4rem | 400 | 1.1 | `about.html`, `404.html` |

Archivo Black loads from Google Fonts with `display=block`; the first logo waits for `document.fonts.ready` so it measures the real face.

## Layout

- Stage: the full viewport, `overflow: hidden`, no scrolling. Logo width `clamp(140px, 20vw, 300px)`, aspect 2:1. Cruise speed is 0.2 of the screen diagonal per second, so a phone and a 2560px screen take the same time to cross.
- On-screen display: fixed along the bottom, 16px from the sides and 10px from the bottom; the count on the left, the controls on the right with a 12px gap.
- About and 404: one column, max 36rem, padding 3rem (404: 6rem) top, 4rem bottom.

## Responsive behavior

- **Breakpoints**: none. No `@media` width queries; everything sizes from the window in JS or with `clamp()`/`vw`.
- **Stage scaling** (`index.html`): `measure()` reads `innerWidth`/`innerHeight` and the logo's size, sets the bounce box to the window minus the logo, and sets cruise speed to 0.2 of the window diagonal per second, so a phone and a 2560px screen take the same time corner to corner. Effect sizes scale with the window too (charge radius 15% of the short side, giant logo `min(50% width, 90% height)`, shockwave reach the diagonal). On `resize` each logo keeps its folded position inside the new box and re-aims for a corner. The logo is `clamp(140px, 20vw, 300px)` wide; the jackpot banner `clamp(64px, 15vw, 220px)`.
- **Device pixel ratio**: the `#burst` and `#aura` canvases are sized `innerWidth x innerHeight x devicePixelRatio` with a matching `setTransform`, so confetti and bursts stay sharp on 2x and 3x screens. The logo is SVG.
- **Phone (390 px) and 320 px**: the logo hits its 140px floor, so it is a larger share of a phone screen; the count and controls stay on one row along the bottom. `html, body` are `overflow: hidden`; no sideways scroll on the screensaver, about or 404 at 320, 390 or 1440 px (checked headless, 2026-12-08). About and 404 are one column with `max(1rem, env(safe-area-inset-left))` side padding.
- **Wide (2560 px)**: the stage fills the whole window; the logo stops growing at 300px and the banner at 220px, so there is more black around them. About stays 36rem wide on black.
- **Touch**: controls are 44x44px. `touch-action: manipulation` on the page; a tap anywhere but a control drops in another logo (`pointerdown`). The idle timer wakes only on `pointermove` and `keydown`, so on a phone a tap without a drag doesn't bring hidden controls back (see Known gaps). No `(hover: hover)` or `(pointer: coarse)` rules; hover isn't styled at all.

## Shapes and depth

No radii, borders or shadows anywhere. Shapes are the logo's skewed wordmark and disc ellipse, 2:1 rectangular confetti (5-14px, spinning, in the logo colors), ring shockwaves and canvas starbursts.

## Components

**Controls** (`#controls` in `index.html`: sound, about, full screen; 44x44px, 24px stroked icons, `#d8d8d8`)

| Variant | Rest | Hover | Pressed | Keyboard focus | Disabled |
| --- | --- | --- | --- | --- | --- |
| Icon button / link | Transparent, grey line icon | Not styled | Not styled | 2px `#d8d8d8` outline, 2px offset | n/a (full screen is `hidden` where unsupported) |
| Idle | Hidden (`visibility: hidden`) with the cursor after 2.5s without pointer or key input; 6s on arrival; never while a control has keyboard focus | | | | |

The sound icon shows a speaker with an X when muted. Keys: S toggles sound, F toggles full screen.

**Corner count**: "N corners", `aria-live="polite"`; pops from 1.6x scale on each corner.

**Logo**: one SVG template, colored with `currentColor`.

**Links** (about, 404): white, underlined, 2px grey focus outline. The about page's closing `.links` row pads each link 0.5rem top and bottom so it is a 44px tap target. Hover not styled.

## Motion

Motion is the product. Values from `index.html` and `motion.js`:

- Brake into a corner over the last 0.12s down to 18% speed (quadratic), then ricochet out at 1.9x and settle over 0.22s.
- Squash and stretch on a hit: 560ms ease-out, passing through black then into the new color.
- New logo pops in: 280ms ease-out, scale 0 to 1.15 to 1.
- Screen flash: single color fades over its duration (ease-out); multi-color flashes hold each color for an equal share, as many colors as fit 334ms apart (the jackpot: pink, orange, yellow, about 367ms each over 1100ms). Every full-screen flash starts at least 334ms after the last (`FLASH_MIN_GAP_MS` and `flashGate` in `motion.js`): a corner flash that comes sooner is skipped, the jam flashes every 400ms, and each impact frame, shard strobe step and dome edge re-roll holds 334ms.
- Stage shake on a hit: `320ms + kick x 4ms` ease-out.
- Banner: 1800ms, scales in from 0.2 with a -8deg turn, holds, fades; its text steps through the first five logo colors, 360ms each (`colorSteps`, the same 334ms floor as the screen flashes).
- Rare events: a jackpot (1 in 35 corners with 4+ logos) and an overload at 50 logos (jam 1500ms, charge 2000ms, squeeze 260ms, fire 170ms, four 420ms bounces, 900ms wind-up, a slow leviathan, 334ms impact frames (one per bounce, three on the final corner), dome and shatter explosions).
- Reduced motion: logos still travel and change color, but every flash, shake, squash, pop, banner, confetti, impact frame and stutter is skipped.

## Do's and don'ts

- Don't flash the screen more than three times in any one second, for everyone, reduced motion or not (WCAG 2.3.1). Joe, 2026-12-08: "Yeah, you can fix both those issues." Route every new full-screen flash through `flashGate`; `test/e2e/flashes.spec.js` fails if two start less than 334ms apart.

No DECISIONS.md exists yet. Patterns the code holds to:

- Do keep the chrome grey `#d8d8d8` on black and let the logos carry all the color.
- Do pick a different color each time (`pickDifferent` in `motion.js`), never the same one twice in a row.
- Do scale sizes and speeds to the viewport (`clamp`, screen diagonal), not fixed pixels.
- Do keep the page a screensaver: no scrolling, no visible headings, controls that hide when idle.
- Don't add any effect that ignores `prefers-reduced-motion`.

## Example prompts

1. "Add a new hit effect in `index.html` that runs on each corner: skip it when `reduceMotion` is true, use only the colors in `COLORS`, and keep it under the 560ms squash-and-stretch."
2. "Add a fourth control to `#controls`: a 40x40px button with a 24px `currentColor` stroked icon (stroke width 2, round caps), a 2px `#d8d8d8` focus outline, hidden with the others when `body.idle`, and a single-letter key shortcut."
3. "Add a banner for a new milestone with `showBanner(text)`: Archivo Black at `clamp(64px, 15vw, 220px)`, centered, cycling through the logo colors over 1800ms."

## Known gaps

- Hover and pressed states of the controls are not styled; link hover on about/404 is not styled.
- On touch screens, once the controls go idle a plain tap fires `pointerdown` but no `pointermove`, so it adds a logo without waking the controls; only a drag brings them back (seen headless with touch emulation, 2026-12-08). Not changed here because it is a behavior change, not layout.
- Canvas drawing details (confetti, lightning, rocks, shards) are summarized, not specified.
