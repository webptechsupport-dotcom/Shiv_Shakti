# SITE.md — SHIV SHAKTI TRAVELS (POC)

## 1. Core Identity
- **Project Name:** SHIV SHAKTI TRAVELS
- **Tagline:** Every Journey Begins With Trust.
- **Stitch Project ID:** `15621345209641036863`
- **Mission:** A premium, commercial-grade customer-facing bus booking web application POC showcasing Himalayan and North Indian intercity routes with interactive seat selection, multi-step checkout, simulated payments, and downloadable PDF tickets.
- **Target Audience:** Intercity & mountain route travelers across Himachal Pradesh, Punjab, Chandigarh, and Delhi NCR, plus client stakeholders evaluating the digital product.
- **Voice:** Trustworthy, refined, warm, adventurous, clear, transparent.

## 2. Visual Language
- **Vibe (Adjectives):** Cinematic, Editorial, Trustworthy, Precision-Crafted.
- **Color Tokens:** Midnight Navy (`#0B1324`), Deep Blue (`#16243D`), Saffron Orange (`#FF6B00`), Accent Light (`#FFB366`), Background (`#F8FAFC`), White (`#FFFFFF`), Primary Text (`#111827`), Muted Text (`#64748B`).
- **Typography:** Manrope / Plus Jakarta Sans (Headings), Inter (Body).

## 3. Architecture & File Structure
- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion + GSAP + Zustand + React Hook Form + Zod + jsPDF + Lucide React + Radix/Shadcn UI.
- **Stitch Staging:** `.stitch/designs/{page}.html` and `.stitch/designs/{page}.png`.
- **Production App:** `src/` (`app/`, `components/`, `data/`, `hooks/`, `services/`, `store/`, `types/`, `lib/`).
- **Navigation Strategy:** Transparent-to-solid sticky navbar (`Home`, `Book Tickets`, `Our Fleet`, `Popular Routes`, `About Us`, `Contact Us`, `My Bookings`, `Login / Sign Up`) + responsive mobile drawer + comprehensive dark navy footer.

## 4. Live Sitemap
- [x] `/` (Home — Cinematic Hero, Floating Search, Destinations, Popular Routes, Fleet Carousel, Amenities, Why Choose Us, How Booking Works, FAQ)
- [x] `/search` (Bus Search Results with Filters, Sorting, Skeletons, Mobile Filter Drawer)
- [x] `/bus/[id]` (Dedicated Bus Detail & Interactive Seat + Boarding/Dropping Selection)
- [x] `/booking` (Seat & Boarding/Dropping Selection Workspace)
- [x] `/checkout` (Multi-Step Passenger Information Form)
- [x] `/payment` (Simulated Payment Checkout with Success/Failure/Retry)
- [x] `/booking-confirmation` (Animated Confirmation + Perforated Digital Ticket + PDF/Print)
- [x] `/ticket/[pnr]` (Standalone Digital Ticket View)
- [x] `/my-bookings` (Local Storage Booking History: Upcoming / Completed / Cancelled)
- [x] `/fleet` (Full Fleet Showcase & Interior/Exterior Gallery)
- [x] `/routes` (Interactive Network & Popular Routes Directory)
- [x] `/about` (Company Story, Vision, Mission, Comfort Commitment)
- [x] `/contact` (Support Form, Office Info Placeholders, FAQ, Floating WhatsApp)
- [x] `/login` (Demo Authentication & Continue as Guest)
- [x] `/register` (Demo Registration)
- [x] `/terms-and-conditions` (Draft Policy Page)
- [x] `/privacy-policy` (Draft Policy Page)
- [x] `/cancellation-refund-policy` (Draft Policy Page)

## 5. The Roadmap (Backlog)
- **High Priority:** Stitch Home + Search + Seat Selection + Checkout + Confirmation screens; Core Next.js App Router scaffold; Centralized data/service layer; Complete booking flow Home -> Search -> Seats -> Passenger Details -> Payment -> Confirmation -> Ticket PDF -> My Bookings.
- **Medium Priority:** Fleet showcase page, Routes directory, About Us, Contact & Support, Login/Register with Guest mode.
- **Low Priority:** Policy pages, GSAP scroll choreography, reduced-motion verification, responsive mobile audit.

## 6. Creative Freedom Guidelines
- No fabricated metrics, fake customer counts, or unverified safety certifications.
- All fares, schedules, routes, and tickets clearly positioned as demonstration POC data.
- High-contrast accessible forms, tactile seat maps (2x2, 2x1, Upper/Lower Sleeper), and crisp digital boarding passes.
