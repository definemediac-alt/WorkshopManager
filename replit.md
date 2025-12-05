# Newtech Autos Workshop Manager

## Overview

Newtech Autos Workshop Manager is a comprehensive Progressive Web Application (PWA) designed for automotive workshop management. The system provides end-to-end workflow management from vehicle inspection through quotation, invoicing, and customer follow-up. Built with a mobile-first approach, it's optimized for Android and iOS platforms while maintaining full desktop functionality.

The application serves two primary user types:
- **Workshop Staff**: Full administrative access to manage inspections, jobs, customers, inventory, and technicians
- **Customers**: Portal access to view their vehicle history, inspection reports, invoices, and service status

Key features include:
- 141+ point vehicle inspection system with before/after capabilities
- Real-time service timeline tracking with technician assignment
- Dynamic quotation and invoice generation with QR code integration
- Customer database with complete service history
- QR sticker generation for vehicle verification
- Inventory management with low-stock alerts
- Comprehensive reporting and analytics
- WhatsApp integration for document sharing
- AI-driven personalized service reminders with intelligent scheduling

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with custom plugins for meta image handling and Replit integration
- **UI Framework**: shadcn/ui (Radix UI primitives) with Tailwind CSS v4
- **Styling**: Custom dark industrial theme optimized for professional automotive environment
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter (lightweight client-side routing)
- **Forms**: React Hook Form with Zod validation
- **PWA**: Service Worker with offline support and caching strategies

**Design Decisions:**
- Mobile-first responsive design with dedicated mobile navigation (Sheet component)
- Dark theme as default for reduced eye strain in workshop environments
- Custom font pairing: Inter (body) and Rajdhani (display) for modern industrial aesthetic
- Component-driven architecture using shadcn/ui for consistency and maintainability
- Offline-first approach with service worker caching for reliability in low-connectivity environments

**Routing Structure:**
- Public routes: `/login`
- Staff routes: Protected admin layout with sidebar navigation
- Customer routes: `/customer/portal` (separate layout without admin sidebar)
- All staff routes wrapped in `<Layout>` component with navigation

### Backend Architecture

**Technology Stack:**
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL via Drizzle ORM
- **Session Management**: express-session with connect-pg-simple (PostgreSQL-backed sessions)
- **Authentication**: bcrypt for password hashing, session-based authentication
- **Build**: esbuild for server bundling with dependency bundling optimization

**Design Decisions:**
- RESTful API architecture organized in `/api` namespace
- Session-based authentication (not JWT) for simpler mobile app integration
- Dual authentication system: separate login flows for staff and customers stored in session
- Database sessions for horizontal scaling capability
- Server bundling with selective external dependencies to optimize cold start times
- Raw body capture for potential webhook integrations (e.g., payment gateways)

**API Structure:**
- `/api/auth/*` - Authentication endpoints (staff/customer login, logout, session check)
- `/api/dashboard/*` - Dashboard statistics and metrics
- `/api/customers/*` - Customer CRUD and related data (vehicles, jobs, invoices)
- `/api/vehicles/*` - Vehicle management
- `/api/jobs/*` - Job/service management and timeline tracking
- `/api/inspections/*` - Inspection data and reports
- `/api/invoices/*` - Invoice generation and management
- `/api/technicians/*` - Technician management and assignment
- `/api/inventory/*` - Parts inventory and usage tracking
- `/api/stickers/*` - QR sticker generation and validation
- `/api/reminders/*` - AI-powered service reminders and scheduling

### Data Storage

**Database Schema (Drizzle ORM):**

**Core Tables:**
- `users` - Staff accounts with username/password authentication
- `customers` - Customer records with optional portal credentials
- `vehicles` - Vehicle records linked to customers (supports multiple vehicles per customer)
- `technicians` - Technician profiles with specialization and availability status
- `jobs` - Service jobs with status tracking and technician assignment
- `job_timeline` - Timeline events for job status updates and notifications
- `inspections` - Detailed inspection data with JSON storage for 141+ point checks
- `invoices` - Invoice records with line items and payment status
- `inventory` - Parts and consumables inventory
- `inventory_usage` - Usage tracking linked to jobs
- `vehicle_stickers` - QR sticker records with validation metadata
- `service_reminders` - AI-generated service recommendations with scheduling data

**Design Decisions:**
- PostgreSQL chosen for ACID compliance, JSON support, and robust session storage
- UUID primary keys for distributed system compatibility
- JSONB columns for flexible inspection data structure (accommodates varying inspection templates)
- Foreign key relationships maintain referential integrity
- Timestamps with `defaultNow()` for audit trails
- Status fields use text types for flexibility (enum-like constraints applied at application layer)
- Drizzle ORM provides type-safe database access with automatic TypeScript inference

**Schema Migration Strategy:**
- Drizzle Kit for schema management
- Migrations stored in `/migrations` directory
- Push-based workflow via `db:push` script for development
- Schema source: `shared/schema.ts` for cross-environment type sharing

### Authentication & Authorization

**Authentication Mechanism:**
- Session-based authentication using PostgreSQL-backed session store
- 30-day session expiration with HTTP-only cookies
- Secure cookies in production (HTTPS required)
- bcrypt password hashing with cost factor 10

**User Types:**
- **Staff**: Full system access via username/password (`users` table)
- **Customer**: Portal-only access via username/password (`customers` table)

**Session Structure:**
```typescript
{
  userId?: string,        // Staff user ID
  customerId?: string,    // Customer ID  
  userType?: "staff" | "customer"
}
```

**Design Decisions:**
- Sessions over JWT for simpler mobile app integration and immediate revocation capability
- Separate user tables prevent privilege escalation
- Session stored in database allows horizontal scaling
- No role-based access control (RBAC) at database level - all staff have admin access
- Customer portal provides read-only access to own data only

### External Dependencies

**Database:**
- PostgreSQL (required) - configured via `DATABASE_URL` environment variable
- Session storage requires PostgreSQL with auto-table creation

**Third-Party Libraries:**

**UI Components:**
- Radix UI primitives (@radix-ui/*) - Headless accessible components
- Lucide React - Icon library
- QRCode.react - QR code generation
- date-fns - Date formatting and manipulation

**Data Management:**
- Drizzle ORM - Type-safe PostgreSQL interface
- Drizzle Zod - Schema validation integration
- TanStack Query - Server state caching and synchronization

**Development Tools:**
- Replit-specific plugins for development banner and code cartography
- Custom Vite plugin for OpenGraph image meta tag injection

**PWA Support:**
- Custom service worker (`client/public/sw.js`) with cache-first and network-first strategies
- Web app manifest for installability
- Offline fallback page

**Potential Integrations (Not Yet Implemented):**
- WhatsApp Business API - Document sharing via WhatsApp
- SMS gateway - Customer notifications
- Payment gateway - Invoice payment processing
- Email service (nodemailer dependency present) - Automated follow-ups

**Environment Configuration:**
- `DATABASE_URL` (required) - PostgreSQL connection string
- `SESSION_SECRET` (optional, defaults to insecure value) - Session encryption key
- `NODE_ENV` - Environment flag (development/production)
- `REPL_ID` - Replit-specific deployment detection

**Build Process:**
- Client build: Vite produces static assets to `dist/public`
- Server build: esbuild bundles server to `dist/index.cjs` with selective dependency bundling
- Allowlisted dependencies bundled into server binary for faster cold starts
- Production start: `node dist/index.cjs` serves bundled client and API