# Design System: SHIV SHAKTI TRAVELS — Premium Bus Booking
**Project ID:** 15621345209641036863

## 1. Visual Theme & Atmosphere
A refined, editorial Indian luxury travel and mobility aesthetic. The atmosphere blends alpine serenity with crisp automotive precision — airy, generous whitespace on clean alabaster surfaces contrasted against deep midnight navy anchors and warm saffron orange action highlights. Every layout prioritizes clarity, visual breathing room, and tactile responsiveness over cluttered travel-aggregator noise.

## 2. Color Palette & Roles
- **Midnight Navy** (#0B1324) — Deep anchor backgrounds, dark hero overlays, primary dark typography headers, footer canvas, and elevated contrast bands.
- **Deep Blue** (#16243D) — Secondary dark surface panels, fleet showcase backdrops, hover states on navy elements, and subtle gradient depth in dark cards.
- **Saffron Orange** (#FF6B00) — Primary brand accent used strictly for primary CTAs (Search Buses, Continue Booking, Book Now), selected seat indicators, active progress steps, and key brand highlights.
- **Warm Amber Light** (#FFB366) — Secondary warm accent for temporarily reserved seat badges, subtle highlights, and luminous accents on dark navy surfaces.
- **Alabaster Mist** (#F8FAFC) — Primary page canvas background across search, checkout, fleet, and informational pages.
- **Pure White** (#FFFFFF) — Elevated card surfaces, floating search widget container, digital ticket canvas, and available seat surfaces.
- **Obsidian Ink** (#111827) — Primary body and heading text on light surfaces.
- **Slate Muted** (#64748B) — Supporting copy, route metadata, duration labels, and secondary form hints.
- **Whisper Border** (#E2E8F0) — Hairline 1px borders for cards, inputs, seat outlines, and ticket dividers.

## 3. Typography Rules
- **Display & Headings:** Manrope / Plus Jakarta Sans — Bold to extrabold weights (`700`–`800`), tight tracking (`-0.025em`), confident editorial scale for hero headlines and section titles.
- **Body & UI Controls:** Inter — Regular to semibold (`400`–`600`), relaxed line height (`1.6`), crisp tabular numerals (`tabular-nums`) for fares, schedules, durations, and PNR codes.

## 4. Component Stylings
- **Buttons:** Tactile pill or subtly rounded (`10px`) buttons. Primary actions use Saffron Orange (#FF6B00) with pure white text and subtle lift on hover. Secondary actions use crisp Midnight Navy (#0B1324) outlines or Deep Blue (#16243D) fills.
- **Cards & Containers:** Softly rounded (`16px`–`20px`) Pure White (#FFFFFF) containers with whisper-soft diffused shadows (`0 10px 30px -10px rgba(11, 19, 36, 0.08)`) and 1px Whisper Border (#E2E8F0).
- **Inputs & Selectors:** Clean labeled fields with subtle slate borders, focus rings in Saffron Orange (#FF6B00), and clear inline validation messaging.
- **Seats:** Tactile rounded squares/berths with clear state encoding: White with `#CBD5E1` border (Available), Saffron Orange `#FF6B00` (Selected), Slate `#CBD5E1` muted (Booked), Amber `#FFB366` (Temporarily Reserved).

## 5. Layout Principles
- Full-bleed 90–100vh cinematic hero section with transparent-to-solid sticky navbar and overlapping floating booking search widget.
- Editorial asymmetric grids for destinations and split layouts for value propositions.
- Responsive collapse to single-column mobile layouts with bottom-sheet filters, touch-friendly 44px+ seat targets, and sticky mobile checkout summaries.
- Consistent `max-w-7xl` (`1280px`) container alignment with generous vertical rhythm.

## 6. Design System Notes for Stitch Generation
- Platform: Web, Desktop-first (with clean mobile adaptability)
- Theme: Light canvas (#F8FAFC) with Midnight Navy (#0B1324) & Deep Blue (#16243D) structural anchors
- Primary Accent: Saffron Orange (#FF6B00) for primary CTAs and active states; Warm Amber (#FFB366) for secondary highlights
- Surface: Pure White (#FFFFFF) cards with 16px rounded corners and subtle diffused shadows
- Text Primary: Obsidian Ink (#111827); Text Muted: Slate Muted (#64748B)
- Fonts: Manrope (headings) and Inter (body/UI)
- Brand: SHIV SHAKTI TRAVELS — "Every Journey Begins With Trust."
