# GovConnect

**A production-ready SaaS platform for managing government contacts with role-based access control, multi-tier subscriptions, and AI-powered email generation.**

🔗 **Live Demo:** [gov-connect.dahbimoad.com](https://gov-connect.dahbimoad.com)

---

## Overview

GovConnect is a comprehensive contact management system designed for government sector professionals. It provides secure access to 1,875+ government agencies and 8,400+ contacts with intelligent daily usage limits and tier-based access control.

---

## Tech Stack

- **Frontend:** Next.js 15.4, React 19, TypeScript, Tailwind CSS
- **Backend:** Prisma ORM, PostgreSQL (Neon), Server Actions
- **Auth:** Clerk with Google OAuth + webhook sync
- **AI:** Google Gemini for email generation
- **State Management:** React Query + Zustand
- **UI Components:** Radix UI + shadcn/ui
- **Deployment:** Vercel

---

## Core Features

### 🔐 Authentication & Authorization
- Email/password and Google OAuth sign-in
- Role-based access control (Admin, User)
- Clerk webhook sync for real-time user management
- Protected routes with middleware

### 🏢 Agency Management
- Browse 1,875 pre-seeded government agencies
- Advanced search and filtering (state, type, county)
- Detailed agency information (website, population, location)
- Admin CRUD operations + CSV import

### 👥 Contact Management
- Access to 8,400+ government contacts
- Smart unlock system with daily limits
- Search by name, email, title, department
- Contact details revealed on unlock

### 📊 Usage Tracking
- Real-time daily usage counter
- Tier-based limits (FREE: 50/day, PRO: 500/day, ENTERPRISE: unlimited)
- Unlock history with timestamps
- Usage analytics dashboard

### 💎 Multi-Tier System
- **FREE:** 50 unlocks/day
- **PRO:** 500 unlocks/day  
- **ENTERPRISE:** Unlimited access
- Automatic upgrade prompts at limit
- Tier comparison modal

### 🤖 AI Email Generator
- Context-aware email generation via Google Gemini
- Multiple tone options (Professional, Friendly, Formal, Casual)
- Purpose templates (Inquiry, Meeting Request, Collaboration, etc.)
- Editable output with copy-to-clipboard

### 👨‍💼 Admin Dashboard
- Full user management (create, edit, suspend, delete)
- Email-based invitation system
- Role and tier assignment
- Agency and contact management
- CSV bulk import
- Usage analytics

### 🎨 Professional UI/UX
- Fully responsive design (mobile/tablet/desktop)
- Dark mode with theme switcher
- Loading skeletons and animations
- Toast notifications
- Confirmation dialogs
- Touch-friendly mobile interface

---

## Database Schema

### Models
- **User** - Authentication, role, tier, status
- **Agency** - Government organizations
- **Contact** - Government employees
- **DailyUsage** - Daily unlock tracking
- **ContactUnlock** - Unlock history
- **ImportHistory** - CSV import logs

### Relationships
```
User → DailyUsage (one-to-many)
User → ContactUnlock (one-to-many)
Agency → Contact (one-to-many)
Contact → ContactUnlock (one-to-many)
```

### Enums
- **UserRole:** ADMIN, USER
- **UserTier:** FREE, PRO, ENTERPRISE
- **UserStatus:** ACTIVE, SUSPENDED

---

## Architecture

### System Flow
```
Client (Browser)
    ↓
Middleware (Auth + Route Protection)
    ↓
Server Actions / API Routes
    ↓
Prisma ORM
    ↓
PostgreSQL Database
```

### Authentication Flow
```
User Sign In
    ↓
Clerk Authentication
    ↓
Webhook → /api/webhooks/clerk
    ↓
Database Sync (role, tier, status)
    ↓
Middleware checks permissions
    ↓
Access granted/denied
```

### Contact Unlock Flow
```
User clicks "Unlock Contact"
    ↓
Check DailyUsage < tier limit
    ↓
Database transaction:
  • Create ContactUnlock
  • Increment DailyUsage
    ↓
Return contact details
    ↓
UI updates
```

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/              # Authentication pages
│   ├── (dashboard)/         # Protected dashboard
│   │   ├── dashboard/       # User dashboard
│   │   ├── agencies/        # Agency listing
│   │   ├── contacts/        # Contact management
│   │   ├── settings/        # User settings
│   │   └── admin/           # Admin panel
│   ├── (marketing)/         # Landing page
│   └── api/                 # Webhooks
│
├── components/
│   ├── ui/                  # Reusable UI components
│   └── ...                  # Feature components
│
├── features/                # Feature-based modules
│   ├── admin/              # Admin features
│   ├── agencies/           # Agency features
│   ├── contacts/           # Contact features
│   └── usage/              # Usage tracking
│
├── hooks/                   # Custom React hooks
├── lib/                     # Utilities & config
│   ├── auth/               # Auth helpers
│   ├── config/             # Configuration
│   └── types/              # TypeScript types
│
└── middleware.ts            # Route protection
```

---

## Key Technical Highlights

### Security
- Clerk webhook signature verification
- SQL injection prevention (Prisma ORM)
- XSS protection (React auto-escaping)
- CSRF protection (Server Actions)
- Role-based access control at multiple layers

### Performance
- React Query caching (5-minute stale time)
- Optimized database queries with indexes
- Next.js automatic code splitting
- Image optimization
- Serverless database connection pooling

### Data Integrity
- Atomic transactions for unlock operations
- Unique constraints prevent duplicates
- Cascade deletes maintain referential integrity
- Date-based usage tracking

---

## Environment Configuration

All settings are configurable via environment variables:

```bash
# Database
DATABASE_URL="postgresql://..."

# Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_..."
CLERK_SECRET_KEY="sk_..."
CLERK_WEBHOOK_SECRET="whsec_..."

# AI (Optional)
GEMINI_API_KEY="..."

# Customizable Limits (Optional)
TIER_LIMIT_FREE=50
TIER_LIMIT_PRO=500
TIER_LIMIT_ENTERPRISE=999999
```

---

## Database Scripts

```bash
pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run migrations
pnpm db:push          # Push schema changes
pnpm db:studio        # Open Prisma Studio GUI
pnpm db:seed          # Seed with 1,875 agencies + 8,400 contacts
```

---

## Features Summary

✅ User authentication with OAuth  
✅ 1,875 government agencies  
✅ 8,400+ government contacts  
✅ Daily usage limits (50/500/unlimited)  
✅ Multi-tier subscription system  
✅ Admin dashboard with full CRUD  
✅ AI-powered email generation  
✅ CSV import functionality  
✅ Usage analytics and history  
✅ Dark mode + responsive design  
✅ Search & filter system  
✅ Role-based access control  
✅ Real-time webhook sync  

---

## Contact

**Developer:** Moad Dahbi  
**Email:** dahbimoad1@gmail.com  
**Website:** [dahbimoad.com](https://dahbimoad.com)  
**LinkedIn:** [Moad Dahbi](https://www.linkedin.com/in/moad-dahbi)

---

**Built with Next.js 15 + React 19 + TypeScript**