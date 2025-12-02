# LostAndFoundQR Design Guidelines

## Design Approach

**Hybrid Strategy**: Clean, functional design system for application interfaces combined with engaging, trust-building elements for public-facing pages.

**Key References**:
- Linear's crisp dashboard aesthetics for management interfaces
- Stripe's clarity for checkout flows
- Airbnb's trust-building patterns for scan/recovery pages

## Core Design Principles

1. **Trust First**: Visual design must convey security and reliability - this platform handles valuable items
2. **Scan Optimized**: Mobile-first approach with large touch targets and instant clarity
3. **Progressive Disclosure**: Show complexity only when needed; hide advanced features behind intuitive access points

## Typography

**Font Families** (via Google Fonts CDN):
- Primary: Inter (headings, UI elements) - weights 400, 500, 600, 700
- Secondary: System font stack for body text (optimal readability)

**Hierarchy**:
- Hero Headlines: text-5xl to text-6xl, font-bold
- Section Headers: text-3xl to text-4xl, font-semibold
- Card Titles: text-xl, font-semibold
- Body Text: text-base, font-normal
- Captions/Labels: text-sm, font-medium

## Spacing System

**Tailwind Units**: Standardize on 4, 6, 8, 12, 16, 24 for consistency
- Component padding: p-6 to p-8
- Section spacing: py-16 to py-24 (desktop), py-12 (mobile)
- Card gaps: gap-6 to gap-8
- Element margins: mb-4, mt-6, mx-4

## Layout Architecture

**Landing Page** (5-7 sections):
1. Hero: 85vh with striking product photography showing QR stickers on real items (bag, keys, laptop), headline "Never Lose What Matters", prominent CTA "Get Your Stickers"
2. How It Works: 3-column grid (Buy → Stick → Recover) with icon illustrations
3. Features Showcase: 2-column alternating layout with device mockups showing dashboard and scan interface
4. Trust Builders: Stats counter (items recovered, active users), testimonial cards in 2-column grid
5. Use Cases: Tabbed interface or card grid (Personal, Business, Family)
6. Pricing: Card-based comparison (Starter Pack, Family Bundle, Business Bulk)
7. CTA + Footer: Newsletter signup, comprehensive footer with quick links, social proof badges

**Application Dashboard**:
- Sidebar navigation (fixed left, 240px width on desktop, collapsible on mobile)
- Main content area: max-w-6xl centered with breathing room
- Card-based layout for QR management grid (3 columns desktop, 1 mobile)

**Scan Page** (Mobile Critical):
- Full-width hero showing item photo
- Contact action buttons in sticky bottom bar with blur backdrop
- Item details in clean cards with generous spacing
- Emergency-style prominence for "Return This Item" primary action

## Component Library

### Navigation
- Header: Sticky top bar with logo left, nav center, CTA button right
- Sidebar: Icon + label format, active state with accent indicator
- Mobile: Hamburger menu with full-screen overlay

### Cards
- Product Cards: Rounded corners (rounded-xl), subtle shadows, hover lift effect
- Dashboard Cards: Border-based (border-2), minimal shadow, clean internal spacing (p-6)
- Scan Result Card: Prominent borders, large touch-friendly buttons

### Forms
- Input fields: Consistent height (h-12), rounded-lg borders, clear focus states
- File uploads: Drag-and-drop zones with preview thumbnails
- Toggle switches for privacy controls (large, clearly labeled)

### Buttons
Primary: Solid fill, rounded-lg, px-8 py-3, font-semibold
Secondary: Border outline, same sizing
Tertiary: Text-only with underline on hover
Hero buttons with blur backdrop when over images

### Data Display
- Analytics Charts: Clean line graphs with minimal gridlines
- Scan Logs: Table format with alternating row treatment
- Stats: Large numerals (text-4xl) with descriptive labels below

### Communication
- Message bubbles: WhatsApp-style threading with timestamps
- Contact buttons: Icon + label, minimum 48px height for touch

## Page-Specific Layouts

**Sticker Purchase Flow**:
- Product grid: 3-4 columns, high-quality sticker photos with zoom on hover
- Cart sidebar: Slide-in panel from right
- Checkout: Single-column centered (max-w-2xl) with progress indicator

**QR Mapping Interface**:
- Split view: QR preview left (sticky), form fields right
- Photo upload: Large drop zone with multiple image preview grid
- Privacy toggles: Grouped in expandable accordion sections

**Scan Landing Page**:
- Immediate visual: Item photo fills top 40vh
- Owner info: Cards with clear iconography (phone, email, location)
- Action hierarchy: "Contact Owner" primary, "Arrange Delivery" secondary
- Trust signals: Platform branding, security badges footer

## Images Strategy

**Hero Section**: Full-width lifestyle photography showing QR stickers in authentic use - close-up of elegant sticker on leather bag, hands scanning with phone. Image should convey premium quality and ease of use.

**Feature Sections**: UI mockups showing actual dashboard and scan interfaces on device frames (phone, laptop). Use screenshot-style imagery for credibility.

**Use Case Cards**: Icon-based illustrations (Heroicons) rather than photos for scalability.

**Item Photos**: User-uploaded content displayed in consistent aspect ratios (4:3 or 1:1) with placeholder images for empty states.

## Accessibility & Polish

- Minimum touch target: 44px
- Color contrast: WCAG AA compliance throughout
- Loading states: Skeleton screens for data-heavy views
- Empty states: Friendly illustrations with clear CTAs
- Error messages: Inline, constructive, with recovery actions
- Success confirmations: Toast notifications, non-intrusive