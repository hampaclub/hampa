---
title: Brand — Logo and Colours
type: standard
status: locked
updated: 2026-12-29
tags: [handbook, brand, design]
---

# Brand: logo and colours

Every screen, email, icon and document uses the official Hampa logo and the four Hampa colours below. Nothing else (decided by the owner on 2026-12-29). Tone of voice is in [01-product-scope.md](01-product-scope.md); right-to-left layout in [07-i18n.md](07-i18n.md).

![Hampa colour palette](../attachments/brand/color-palette.png)

## The palette

| Name | Hex | Token | Main use |
|---|---|---|---|
| Yellow | `#FFD401` | `--brand-yellow` | The logo. Primary actions in dark mode, highlights, badges |
| Green | `#005246` | `--brand-green` | Primary actions and links in light mode, brand surfaces (header), dark-mode base |
| Cream | `#FFEFCA` | `--brand-cream` | Light backgrounds and surfaces, text on green |
| Khaki | `#B39F6B` | `--brand-khaki` | Borders, dividers, charts, quiet decoration |

The source file is `docs/attachments/brand/color-palette.png`. The values live in two places: `src/styles/tokens.css` for CSS, and `src/lib/brand.ts` for places CSS can't reach (the browser theme colour). A test keeps them identical.

## Rules for colours

1. **Components use semantic tokens only** (`bg-primary`, `text-muted-foreground`, `border-border`, `bg-brand-green`…), never a raw hex or a Tailwind palette colour such as `bg-yellow-400`. A test fails on raw hex in any `.ts`, `.tsx` or `.css` file in `src/` outside `tokens.css` and `brand.ts`; `icon.svg` is the only other file allowed to hold the two hex values.
2. **Every token is one of the four colours, or a tint or shade mixed from them** (with white, black or each other). Tints are defined once in `tokens.css`, with the mix written beside them.
3. **The one exception:** `--destructive` is a soft terracotta, because failure states are never red or punitive ([01-product-scope.md](01-product-scope.md)). It is the only colour outside the palette.
4. **Contrast** (WCAG AA): normal text 4.5:1, large text and controls 3:1. The pairs that pass:

| Text or element | On | Ratio | Allowed |
|---|---|---|---|
| Dark green text `#00312A` | Light background `#FFF8E7` | 13.5 | Body text, light mode |
| Green | Cream / light background | 8.0 / 8.6 | Links, buttons, headings |
| Cream | Green | 8.0 | Text on primary buttons and on the header |
| Yellow | Green | 6.4 | The logo, yellow text or icons on green |
| Green | Yellow | 6.4 | Text on yellow buttons and badges |
| Cream / yellow | Dark background `#00211C` | 15 / 11.9 | Dark mode text and actions |
| Light khaki `#CABC97` | Green / dark background | 4.9 / 9.0 | Secondary text in dark mode and on the header |
| Khaki | Light background | 2.5 | **Never for text.** Borders and decoration only |
| Yellow | Cream, white or light background | 1.35 | **Never.** Not for text, icons or the logo |

## The logo

The official wordmark is `src/assets/brand/hampa-logo.png` (2247 × 622, yellow `#FFD401` on transparent). Use it through the component:

```tsx
import { HampaLogo } from "@/components/brand/hampa-logo";

<HampaLogo alt={t("meta.title")} className="h-7 w-auto sm:h-9" eager />
```

1. **Only on brand green or the dark background.** The logo is yellow, so on cream, white or any light background it disappears (1.35:1). Put it on a green surface, like the header.
2. **Don't change it:** no recolouring, stretching, rotating, outlines, shadows, effects or redrawing. Keep its proportions (`w-auto`).
3. **Clear space:** at least the height of the footprint's dots around it. **Minimum height:** 24 px. (Proposed defaults until the owner confirms them.)
4. **Alt text** is the translated name (`meta.title`), never the file name.
5. Only one logo per screen, normally in the header.

The app icon (`src/app/icon.svg`) is a green square with a yellow H, in the same two colours. Changing the logo or the icon is an owner decision.

## Brand surfaces

A brand surface (the header) is green in **both** themes. It carries the `dark` class, so the controls inside get the dark-theme tokens (cream text, light khaki secondary text, cream selected state) and stay readable on green.

## Dark mode

| Role | Light | Dark |
|---|---|---|
| Background | Cream tint `#FFF8E7` | Deep green `#00211C` |
| Text | Dark green `#00312A` | Cream |
| Primary action | Green, cream text | Yellow, green text |
| Secondary text | `#517557` | `#CABC97` |
| Borders | Khaki tint `#DDD0AF` | Cream at 14% |
| Focus ring | Green | Yellow |

## Changing the brand

A new colour, a different logo, or a token that isn't mixed from the palette needs the owner's yes. Change this page, `tokens.css`, `brand.ts` and the test together, with a change note.
