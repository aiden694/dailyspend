# Design Brief

## Purpose & Tone
Personal finance tracking without anxiety. Refined minimalism — modern, accessible, calm. Users need confidence, not fear.

## Differentiation
Warm, personable finance app. Not corporate/banking. Focused on insights and clarity over complexity.

## Palette (OKLCH)
| Token | Light | Dark | Purpose |
|-------|-------|------|----------|
| Primary | 0.65 0.15 175 | 0.68 0.14 175 | Teal accent, confident actions, CTAs |
| Foreground | 0.12 0.02 55 | 0.96 0.01 70 | Warm charcoal (light) / soft text (dark) |
| Muted | 0.92 0.01 65 | 0.25 0.01 60 | Secondary, de-emphasized content |
| Destructive | 0.58 0.22 25 | 0.68 0.19 22 | Delete, clear, destructive actions |
| Chart | 0.65/0.70/0.55/0.80/0.75 | 0.70/0.72/0.65/0.82/0.78 | Category breakdown visualization |

## Typography
- Display: DM Sans (modern, geometric, confident)
- Body: DM Sans (consistent, clean, 400 weight)
- Mono: Geist Mono (for amounts, numbers, technical content)
- Scale: 12/14/16/18/20/24/32/48px

## Shape Language
- Border radius: 8px cards, 6px inputs, 4px small elements
- Spacing density: Tight cards (16px padding), moderate gutters (24px)
- Shadows: Subtle elevation via shadow-sm / shadow-md only

## Elevation & Depth
- Background: Warm beige-grey
- Card: Slightly warmer than background, 1px border
- Popover: Elevated above card
- No drop shadows on page — only on interactive overlays

## Structural Zones
| Zone | Light BG | Dark BG | Style |
|------|----------|---------|-------|
| Header | Same as card | 0.18 | Border-bottom, subtle elevation |
| Content | Background | Background | Main reading area |
| Sidebar (filters) | Muted/40 | 0.22 | Light box on dark, subtle separation |
| Footer | Same as background | Same as background | Border-top, muted text |

## Spacing & Rhythm
- Page padding: 24px (mobile), 32px (desktop)
- Card gap: 16px
- Section gap: 32px
- Consistent vertical rhythm

## Component Patterns
- Buttons: Primary (teal, full width on mobile), secondary (muted), destructive (red)
- Forms: Bordered inputs, clear labels, inline validation
- Cards: Transaction list items, summary cards, category breakdowns
- Tables: Expense list sortable, minimal borders

## Motion
- Smooth transitions: all 0.3s cubic-bezier(0.4, 0, 0.2, 1)
- Hover states: +5% lightness shift on interactive elements
- No animations on page load — focus on interaction feedback

## Dark Mode
Designed intentionally — not inverted. Slightly elevated backgrounds to prevent flatness. Teal accent pops. Muted text for hierarchy.

## Constraints
- No gradients on backgrounds
- No neon or glow effects
- Charts use palette colors only
- Semantic token usage mandatory

## Signature Detail
Warm, subtle horizontal dividers (1px border-muted) between major sections. Reinforces editorial calm without visual clutter.
