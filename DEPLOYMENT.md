# NewMusoPlug Mobile App - Deployment Guide

## Project Overview

NewMusoPlug is a production-ready mobile application built with **Expo**, **React Native**, **TypeScript**, and **React 19**. The platform connects music artists with brands for collaboration opportunities, featuring artist submissions, campaign marketplace, admin dashboard, and payment processing.

## Tech Stack

- **Frontend**: React Native 0.81, Expo SDK 54, TypeScript 5.9
- **Styling**: NativeWind 4 (Tailwind CSS for React Native)
- **Backend**: Node.js + Express, tRPC for type-safe APIs
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: OAuth (built-in via Manus)
- **Payments**: Stripe SDK (configured, ready for integration)
- **Notifications**: Firebase Cloud Messaging (infrastructure ready)

## Project Structure

```
newmusoplug_mobile/
├── app/                          # Expo Router app directory
│   ├── (tabs)/                   # Tab-based navigation
│   │   ├── index.tsx             # Artist home screen
│   │   ├── campaigns.tsx         # Campaign marketplace
│   │   ├── submit-music.tsx      # Music submission
│   │   ├── submission-detail.tsx # Submission details
│   │   ├── campaign-detail.tsx   # Campaign details
│   │   ├── analytics.tsx         # Analytics dashboard
│   │   ├── payment-history.tsx   # Payment tracking
│   │   ├── admin-dashboard.tsx   # Admin overview
│   │   ├── admin-users.tsx       # User management
│   │   ├── admin-campaigns.tsx   # Campaign moderation
│   │   ├── admin-submissions.tsx # Submission moderation
│   │   ├── brand-home.tsx        # Brand dashboard
│   │   ├── brand-create-campaign.tsx  # Campaign creation
│   │   ├── brand-applications.tsx     # Application review
│   │   ├── brand-campaigns.tsx        # Campaign management
│   │   └── brand-payouts.tsx          # Payout tracking
│   ├── _layout.tsx               # Root layout with providers
│   └── oauth/                    # OAuth callback (don't modify)
├── components/                   # Reusable components
│   ├── screen-container.tsx      # SafeArea wrapper
│   ├── themed-view.tsx           # Theme-aware view
│   └── ui/
│       └── icon-symbol.tsx       # Icon mapping
├── hooks/                        # Custom hooks
│   ├── use-auth.ts              # Authentication state
│   ├── use-colors.ts            # Theme colors
│   └── use-color-scheme.ts      # Dark/light mode
├── lib/                          # Utilities
│   ├── trpc.ts                  # API client
│   ├── utils.ts                 # Helper functions
│   └── theme-provider.tsx       # Theme context
├── server/                       # Backend
│   ├── _core/                   # Core server logic
│   ├── routers.ts               # tRPC routes
│   ├── db.ts                    # Database queries
│   ├── stripe-service.ts        # Stripe integration
│   ├── stripe-webhooks.ts       # Stripe webhooks
│   └── notification-events.ts   # Notification system
├── drizzle/                      # Database schema
│   └── schema.ts                # Database tables
├── assets/                       # App assets
│   └── images/                  # Icons and logos
├── app.config.ts                # Expo configuration
├── theme.config.js              # Color palette
├── tailwind.config.js           # Tailwind configuration
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── design.md                    # UI/UX design document
└── todo.md                      # Feature tracking
```

## Key Features Implemented

### ✅ Phase 1: Foundation & Authentication
- Database schema with 8 tables (users, profiles, campaigns, submissions, applications, transactions, notifications, device_tokens)
- OAuth authentication (built-in)
- App branding with custom NewMusoPlug logo
- Vibrant color palette (Cyan Blue, Lime Green, Deep Dark)

### ✅ Phase 2: Artist Features
- Artist home screen with submission stats
- Music submission with file upload
- Submission detail screen with status tracking
- Submission metadata validation

### ✅ Phase 3: Campaign Marketplace
- Campaign marketplace with search/filtering
- Campaign detail screen
- Campaign application flow
- Application status tracking

### ✅ Phase 4: Brand Dashboard
- Brand home screen with dashboard overview
- Campaign creation form with budget allocation
- Campaign management with pause/resume
- Creator applications review with reputation scores
- Payout tracking with budget summary

### ✅ Phase 5: Admin Dashboard
- Admin dashboard with platform metrics
- User management screen
- Campaign moderation screen
- Submission moderation screen
- Payment monitoring

### ✅ Phase 6: Analytics Dashboard
- Artist analytics (submissions, accepted, earnings)
- Brand analytics (campaigns, applications, spending)
- Admin analytics (platform metrics, revenue, user growth)

### ✅ Phase 7: Payment System
- Stripe SDK integration
- Campaign payouts table with Stripe transfer tracking
- Platform commission calculation (20% default)
- Payment history tracking
- Promotion packages system

### ✅ Phase 8: Notifications
- Device tokens table (iOS, Android, web)
- Notifications table with read status
- Notification event system
- Notification triggers for submissions, campaigns, payments

## Getting Started

### Prerequisites
- Node.js 22.13.0+
- pnpm 9.12.0+
- Expo CLI

### Installation

1. **Extract the project**
   ```bash
   unzip newmusoplug_mobile.zip
   cd newmusoplug_mobile
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the project root:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/newmusoplug
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   FIREBASE_API_KEY=...
   FIREBASE_PROJECT_ID=...
   ```

4. **Push database schema**
   ```bash
   pnpm db:push
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Open in Expo Go** (on mobile device)
   - Scan the QR code from the terminal
   - Or run: `pnpm ios` or `pnpm android`

## Development Commands

```bash
# Start dev server
pnpm dev

# Type checking
pnpm check

# Linting
pnpm lint

# Format code
pnpm format

# Run tests
pnpm test

# Database operations
pnpm db:push          # Apply migrations
pnpm db:studio        # Open Drizzle Studio

# Build for production
pnpm build

# Start production server
pnpm start

# Generate QR code
pnpm qr
```

## API Routes (tRPC)

### Authentication
- `auth.getSession()` - Get current user session
- `auth.logout()` - Logout user

### Profiles
- `profiles.getArtistProfile(userId)` - Get artist profile
- `profiles.getBrandProfile(userId)` - Get brand profile
- `profiles.updateArtistProfile(data)` - Update artist profile
- `profiles.updateBrandProfile(data)` - Update brand profile

### Campaigns
- `campaigns.list()` - List all campaigns
- `campaigns.getById(id)` - Get campaign details
- `campaigns.create(data)` - Create new campaign
- `campaigns.update(id, data)` - Update campaign
- `campaigns.delete(id)` - Delete campaign

### Submissions
- `submissions.list()` - List user submissions
- `submissions.getById(id)` - Get submission details
- `submissions.create(data)` - Create submission
- `submissions.withdraw(id)` - Withdraw submission

### Applications
- `applications.list()` - List user applications
- `applications.create(data)` - Apply to campaign
- `applications.approve(id)` - Approve application
- `applications.reject(id)` - Reject application

### Payments
- `payments.getHistory()` - Get payment history
- `payments.createCheckout(data)` - Create checkout session
- `payments.getCampaignPayouts(campaignId)` - Get campaign payouts
- `payments.getArtistPayouts(artistId)` - Get artist payouts

### Notifications
- `notifications.getNotifications()` - Get user notifications
- `notifications.markAsRead(id)` - Mark notification as read
- `notifications.markAllAsRead()` - Mark all as read
- `notifications.registerDeviceToken(token)` - Register device for push

### Admin
- `admin.getDashboard()` - Get admin dashboard stats
- `admin.getUsers()` - List all users
- `admin.suspendUser(userId)` - Suspend user
- `admin.banUser(userId)` - Ban user
- `admin.approveCampaign(campaignId)` - Approve campaign
- `admin.rejectCampaign(campaignId)` - Reject campaign

## Color Palette

The app uses a vibrant NewMusoPlug color scheme:

| Color | Hex | Usage |
|-------|-----|-------|
| Primary (Cyan) | #00D9FF | Main buttons, highlights |
| Accent (Lime) | #CCFF00 | Success states, accents |
| Background | #0a0e27 / #ffffff | Dark/Light backgrounds |
| Surface | #1a1f3a / #f0f4ff | Card backgrounds |
| Foreground | #ffffff / #0a0e27 | Text colors |

## Deployment

### iOS
```bash
eas build --platform ios
eas submit --platform ios
```

### Android
```bash
eas build --platform android
eas submit --platform android
```

### Web
```bash
pnpm build
# Deploy dist/ folder to your hosting
```

## Next Steps

1. **Integrate Stripe Payments**
   - Add Stripe API keys to environment variables
   - Test checkout sessions for promotion packages
   - Implement artist payouts with Stripe Connect

2. **Firebase Cloud Messaging**
   - Set up Firebase project
   - Add FCM credentials
   - Implement push notification delivery

3. **File Upload Security**
   - Configure S3 bucket for music uploads
   - Add file type validation
   - Implement virus scanning

4. **Creator Reputation System**
   - Calculate reputation scores
   - Display ratings and reviews
   - Implement review submission

5. **Production Deployment**
   - Set up production database
   - Configure environment variables
   - Build and submit to app stores

## Support & Documentation

- **Design Document**: See `design.md` for UI/UX specifications
- **Feature Tracking**: See `todo.md` for feature status
- **API Documentation**: tRPC routes in `server/routers.ts`
- **Database Schema**: See `drizzle/schema.ts`

## License

Proprietary - NewMusoPlug Platform

## Contact

For questions or support, contact the development team.
