# Design system

## Brand analysis
| Name | Hex | Use |
|---|---|---|
| Black Forest | #013C19 | Primary (light), footer, dark banner |
| Slime Lime | #AAF104 | Accent; primary in dark theme. Fill only on light surfaces |
| Tangerine Dream | #FF914D | Deals and discount badges, forest text |
| Icy Blue | #A8D8FF | Secondary sections, forest text |
| Old Lace | #F5EFDF | Text on forest, warm neutral |

Logo mark: a shopping bag forming a "B". Personality: fresh, confident, friendly.

| Original file | What it is | Served as |
|---|---|---|
| `logo2.png` | Dark wordmark | `brand/logo-on-light.png` |
| `logo.png` | White wordmark | `brand/logo-on-dark.png` |
| `logo mark.png` | Colour mark | `brand/mark-light.png` |
| `logo mark2.png` | White and lime mark | `brand/mark-dark.png`, app icons |
| `01`, `02`, `04` | Mark, lockup on photo, mark variants | Reference only |
| `03` | Palette | Source of the tokens |

`Stacks.txt` is empty. The owner later supplied the Tiki banner reference (`docs/references/`).

## UI reference (`ui inspiration.png`, a food and super-app UI)
Taken: pill search beside round icon buttons, compact rounded banner with dots, small category tiles,
two-up image cards with overlaid chips, sticky section pills, quiet off-white canvas, labelled bottom bar.
Not copied: its green, its centre floating button, its layout pixel for pixel.

## Typography
No typography guideline supplied. Montserrat for headings (close to the wordmark), Plus Jakarta Sans for text.

## Tokens (`app/globals.css`)
Semantic colours for light and dark; radius card 1.25rem, control 0.875rem; easing cubic-bezier(.22,1,.36,1).
Spacing and breakpoints: Tailwind defaults. Touch targets 44px for primary controls.
Banner artwork: 1600×900. Layout reference: `docs/references/tiki-banners.jpg`.
