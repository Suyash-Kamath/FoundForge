# LostAndFoundQR - Lost Item Recovery Platform

## Project Overview

LostAndFoundQR is a comprehensive lost and found platform featuring QR code stickers for item tracking. Users can purchase QR stickers, map them to their valuable items, and enable recovery through a mobile-optimized scan experience.

## Core Features

1. **QR Code Stickers** - Dynamic codes that can be purchased, mapped to items, and updated anytime
2. **User Authentication** - Replit Auth with OpenID Connect (supports Google, GitHub, Apple, email)
3. **Item Mapping** - Link QR codes to items with photos, descriptions, and recovery messages
4. **Scan Experience** - Mobile-optimized public page for finders to contact owners
5. **Privacy Controls** - Users control what information finders can see (email, phone, address)
6. **In-App Messaging** - Secure communication between owners and finders
7. **Delivery Integration** - Request courier pickup for item returns
8. **Scan Analytics** - Track where and when QR codes are scanned
9. **Tipping System** - Thank finders with tips (5% of item value suggested)

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon) + Drizzle ORM
- **Auth**: Replit Auth (OpenID Connect)
- **State**: TanStack Query (React Query)
- **Routing**: wouter

## Project Structure

```
├── client/                  # Frontend React application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── dashboard/   # Dashboard-specific components
│   │   │   ├── forms/       # Form components (ItemForm, ProfileForm)
│   │   │   ├── landing/     # Landing page sections
│   │   │   └── ui/          # shadcn/ui components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utilities and query client
│   │   ├── pages/           # Page components
│   │   └── App.tsx          # Main app with routing
│   └── index.html
├── server/                  # Backend Express application
│   ├── db.ts                # Database connection
│   ├── index.ts             # Server entry point
│   ├── routes.ts            # API routes
│   ├── storage.ts           # Database storage layer
│   └── replitAuth.ts        # Authentication setup
├── shared/                  # Shared code between client/server
│   └── schema.ts            # Drizzle schema + Zod types
└── design_guidelines.md     # UI/UX design specifications
```

## Database Schema

- **users** - User accounts with privacy settings
- **sessions** - Express session storage
- **qrCodes** - QR code stickers (unmapped, mapped, deactivated)
- **items** - Items linked to QR codes
- **scanLogs** - Scan analytics with device/location data
- **messages** - Owner-finder communication
- **orders** - Sticker purchases
- **deliveryRequests** - Return delivery coordination
- **tips** - Finder rewards

## API Endpoints

### Authentication
- `GET /api/login` - Initiate Replit Auth login
- `GET /api/callback` - Auth callback
- `GET /api/logout` - Logout
- `GET /api/auth/user` - Get current user
- `PATCH /api/auth/user` - Update user profile

### QR Codes
- `GET /api/qr-codes` - List user's QR codes
- `GET /api/qr-codes/:id` - Get QR code details
- `PATCH /api/qr-codes/:id` - Update QR code

### Items
- `GET /api/items` - List user's items
- `GET /api/items/:id` - Get item details
- `POST /api/items` - Create item (map to QR)
- `PATCH /api/items/:id` - Update item
- `DELETE /api/items/:id` - Delete item

### Scans & Analytics
- `GET /api/scans` - Get user's scan logs
- `GET /api/scan/:code` - Public: Get scan page data
- `POST /api/scan/:code/message` - Public: Send message to owner
- `POST /api/scan/:code/delivery` - Public: Request delivery

### Orders & Deliveries
- `GET /api/orders` - List orders
- `POST /api/orders` - Create order (generates QR codes)
- `GET /api/deliveries` - List delivery requests

### Messages
- `GET /api/messages` - List messages
- `POST /api/messages` - Send message

## Running the Application

```bash
npm run dev          # Start development server
npm run db:push      # Push schema to database
```

## Design Philosophy

The design follows a trust-first approach inspired by:
- Linear's crisp dashboard aesthetics
- Stripe's clarity for checkout flows
- Airbnb's trust-building patterns

Primary color: Blue (#0A5D9E) - conveys security and reliability.

## User Flows

1. **Purchase Flow**: Landing → Shop → Select Pack → Customize → Checkout → QR codes generated
2. **Mapping Flow**: Dashboard → QR Codes → Select unmapped → Add item details → Save
3. **Recovery Flow**: Finder scans QR → View item info → Contact owner → Arrange return
4. **Analytics Flow**: Dashboard → Analytics → View scan activity and locations
