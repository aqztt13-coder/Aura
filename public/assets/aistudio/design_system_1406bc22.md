---
name: "متجر كوزمتك — Luxury Feminine Beauty Design System"
description: "100% Arabic RTL luxury mobile e-commerce PWA design system for women's cosmetics and perfumes, pairing soft lavender surfaces with royal purple accents and deep dark plum."
---

## Overview

**متجر كوزمتك وعطور نسائية** embodies modern feminine luxury tailored for an Arabic-first mobile shopping experience. The aesthetic balances airy, generous whitespace with crisp white product cards resting on a barely-there lavender-tinted canvas, anchored by deep dark plum typography and royal purple calls to action.

- **Directionality:** Strictly 100% Right-to-Left (`dir="rtl"`, `lang="ar"`). Every layout, icon alignment, arrow direction, and carousel control respects Arabic reading flow.
- **Style:** Soft Minimalist Luxury — rounded 20px–24px silhouettes, diffused ambient shadows, and botanical elegance without visual clutter.

## Colors

The palette preserves the exact brand colors: **Soft Lavender (`#F3EDF7`)** for gentle containers and category halos, **Crisp White (`#FFFFFF`)** for elevated product cards, **Royal Purple (`#6B3FA0`)** for primary actions and wishlist highlights, and **Deep Dark Plum (`#1F152B`)** for headings and the floating bottom navigation bar.

```yaml
colors:
  primary: "#6B3FA0"
  on-primary: "#FFFFFF"
  primary-hover: "#5B2F90"
  primary-soft: "#EEDBFF"
  on-primary-soft: "#2A0053"
  lavender-accent: "#F3EDF7"
  on-lavender: "#1F152B"
  dark-plum: "#1F152B"
  on-dark-plum: "#FFFFFF"
  surface: "#FAF7FC"
  on-surface: "#1F152B"
  surface-card: "#FFFFFF"
  on-surface-card: "#1F152B"
  surface-muted: "#F3EDF7"
  on-surface-muted: "#4E425B"
  text-muted: "#665973"
  outline: "#E6E0EA"
  outline-subtle: "#F3EDF7"
  gold-accent: "#AF8C3C"
  success: "#166534"
  on-success: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
```

## Typography

Clean, geometric Arabic typography using **Cairo** for expressive headings, prices, and navigation labels, paired with **Tajawal** for legible product descriptions, form labels, and metadata. All prices and quantities use `tabular-nums` for clean vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Cairo"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 44px
  display-lg-mobile:
    fontFamily: "Cairo"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
  headline-lg:
    fontFamily: "Cairo"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
  headline-md:
    fontFamily: "Cairo"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
  title-lg:
    fontFamily: "Cairo"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 26px
  title-md:
    fontFamily: "Cairo"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 22px
  body-lg:
    fontFamily: "Tajawal"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 26px
  body-md:
    fontFamily: "Tajawal"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  body-sm:
    fontFamily: "Tajawal"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
  label-lg:
    fontFamily: "Cairo"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
  label-md:
    fontFamily: "Tajawal"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  label-sm:
    fontFamily: "Tajawal"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
```

## Layout & Spacing

Mobile-first single-column fluid layout (`390px` target viewport) with `20px` horizontal page margins and a `4px`/`8px` spacing rhythm. Generous vertical spacing separates hero banners, category strips, and product grids, with `112px` (`pb-28`) bottom clearance on destination screens for the floating bottom navigation bar.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 28px
  page-margin: 20px
```

## Elevation & Depth

Depth is achieved through **tonal layering** and **soft ambient plum-tinted shadows** rather than heavy borders:
- **Canvas (`surface`):** `#FAF7FC` provides a subtle warm-lilac backdrop.
- **Product & Checkout Cards (`surface-card`):** Crisp `#FFFFFF` with `0 8px 24px -4px rgba(31, 21, 43, 0.06)` shadow and optional `1px` `outline-subtle` border.
- **Floating Bottom Navigation:** Deep dark plum (`#1F152B`) pill floating `20px` above the bottom edge with `0 12px 32px -4px rgba(31, 21, 43, 0.28)` shadow.

## Shapes

Generous, organic curves define the feminine luxury character. Cards and hero banners use `20px`–`24px` corners (`rounded-lg` and `rounded-xl`), while primary CTAs, badges, and the floating bottom navigation bar use full pill silhouettes (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  2xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel silk-smooth and responsive—quick state feedback on wishlist hearts and quantity steppers, and gentle deceleration on card and drawer transitions.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language & Tone:** 100% Arabic (`lang="ar"`, `dir="rtl"`), feminine, refined, and welcoming—addressing the shopper directly in feminine singular (`اكتشفي`, `تسوقي الآن`, `أضيفي إلى السلة`).
- **Currency & Numbers:** All prices are displayed in Iraqi Dinar (`د.ع`) with Western Arabic numerals and comma separators (e.g., `135,000 د.ع`) for instant scannability.
- **Action Labels:** Clear outcome-oriented verbs (`تسوقي الآن`, `أضيفي إلى السلة`, `تأكيد الطلب عبر واتساب`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
