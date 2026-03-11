# NewMusoPlug Mobile App - Design Document

## Overview

NewMusoPlug is a mobile platform connecting independent artists with brand campaigns. Artists submit music for promotion, browse brand partnership opportunities, and manage their submissions. Brands discover talent and manage campaigns. Admins oversee the entire platform.

---

## Screen List

### Authentication & Onboarding
1. **Login Screen** - OAuth login, email/password fallback
2. **Sign Up Screen** - User role selection (Artist/Brand/Admin)
3. **Profile Setup** - Complete user profile information
4. **Onboarding Flow** - Role-specific introduction

### Artist Screens
5. **Artist Home** - Dashboard with submission stats, recent campaigns
6. **Music Submission** - Upload music file, add metadata, submit
7. **My Submissions** - List of submitted tracks, status tracking
8. **Campaign Marketplace** - Browse available brand campaigns
9. **Campaign Detail** - View campaign details, apply to campaign
10. **Artist Profile** - Edit profile, view stats, manage account

### Brand Screens
11. **Brand Home** - Dashboard with campaign stats, submissions received
12. **Create Campaign** - Set up new brand campaign
13. **Campaign Management** - View active campaigns, manage submissions
14. **Submissions Review** - Review artist submissions for campaigns
15. **Brand Profile** - Edit brand profile, manage account

### Admin Screens
16. **Admin Dashboard** - Platform overview, user stats, revenue
17. **User Management** - View/manage users, roles, permissions
18. **Campaign Moderation** - Review and approve campaigns
19. **Submission Moderation** - Review submissions for quality
20. **Analytics** - Platform analytics, trends, performance

### Shared Screens
21. **Settings** - App preferences, notifications, privacy
22. **Help/Support** - FAQ, contact support
23. **Notifications** - Push notification history

---

## Primary Content and Functionality

### Artist Home Screen
- **Header**: Artist name, profile picture, verification badge
- **Stats Cards**: Total submissions, accepted campaigns, earnings
- **Recent Activity**: Last 5 submissions with status
- **Quick Actions**: "Submit Music" button, "Browse Campaigns" button
- **Featured Campaigns**: 3-4 highlighted brand campaigns
- **Functionality**: Tap stats to view details, tap campaign to view details

### Music Submission Screen
- **File Upload**: Drag-drop or tap to select MP3/WAV file
- **Metadata Form**:
  - Track title (required)
  - Artist name (pre-filled)
  - Genre (dropdown)
  - Mood/Tags (multi-select)
  - Description (optional)
- **Preview**: Show file size, duration, format
- **Submit Button**: Validate and submit
- **Success State**: Confirmation with submission ID

### Campaign Marketplace
- **Filter Bar**: Genre, mood, budget range, deadline
- **Campaign Cards**: Campaign name, brand logo, budget, deadline, apply button
- **Search**: Search campaigns by keyword
- **Sorting**: Sort by deadline, budget, relevance
- **Functionality**: Tap card to view details, tap apply to submit

### Campaign Detail Screen
- **Header**: Campaign name, brand logo, deadline
- **Campaign Info**:
  - Budget/Payment amount
  - Description and requirements
  - Number of spots available
  - Submission deadline
  - Brand contact info
- **Requirements Section**: Audio specs, content guidelines
- **Apply Button**: Submit application or view submitted track
- **Functionality**: View full details, apply or withdraw application

### Brand Home Screen
- **Header**: Brand name, logo, verification badge
- **Stats Cards**: Active campaigns, submissions received, accepted artists
- **Campaign List**: Active campaigns with submission count
- **Create Campaign Button**: Launch new campaign
- **Recent Submissions**: Latest submissions to review
- **Functionality**: Tap campaign to manage, tap submission to review

### Admin Dashboard
- **Overview Cards**: Total users, active campaigns, submissions, revenue
- **Charts**: User growth, submission trends, revenue
- **Quick Actions**: Manage users, moderate campaigns, view analytics
- **Alerts**: Flagged content, pending approvals
- **Functionality**: Tap cards to drill down, tap alerts to take action

---

## Key User Flows

### Flow 1: Artist Submits Music
1. Artist taps "Submit Music" on home screen
2. Selects audio file from device
3. Fills in track metadata (title, genre, mood, description)
4. Reviews submission preview
5. Taps "Submit"
6. Receives confirmation with submission ID
7. Submission appears in "My Submissions" list

### Flow 2: Artist Applies to Campaign
1. Artist browses campaign marketplace
2. Filters by genre/mood/budget
3. Taps campaign card to view details
4. Reviews requirements and payment
5. Taps "Apply" button
6. Selects previously submitted track or uploads new one
7. Confirms application
8. Application appears in "My Submissions" with campaign status

### Flow 3: Brand Reviews Submissions
1. Brand logs in to home screen
2. Views active campaigns with submission count
3. Taps campaign to view submissions
4. Browses submission list with artist info, track preview
5. Taps submission to listen and review
6. Accepts or rejects submission
7. Sends feedback to artist
8. Accepted artist receives payment notification

### Flow 4: Admin Moderates Platform
1. Admin logs in to dashboard
2. Views platform overview and alerts
3. Taps "Manage Users" to review user accounts
4. Taps "Moderate Campaigns" to review brand campaigns
5. Approves or flags content
6. Views analytics to track platform health
7. Takes action on flagged content

---

## Color Choices

### NewMusoPlug Brand Colors
- **Primary**: `#FF6B35` (Vibrant Orange) - Energy, creativity, music
- **Secondary**: `#004E89` (Deep Blue) - Trust, professionalism
- **Accent**: `#F7B801` (Gold) - Premium, success, achievement
- **Success**: `#22C55E` (Green) - Accepted, approved
- **Warning**: `#F59E0B` (Amber) - Pending, attention needed
- **Error**: `#EF4444` (Red) - Rejected, errors
- **Neutral Background**: `#FFFFFF` (White) - Light mode
- **Neutral Background Dark**: `#0F172A` (Dark Blue) - Dark mode
- **Text Primary**: `#1F2937` (Dark Gray) - Main text
- **Text Secondary**: `#6B7280` (Medium Gray) - Secondary text
- **Border**: `#E5E7EB` (Light Gray) - Dividers, borders

### Design Principles
- **Vibrant and Modern**: Orange primary color conveys creativity and energy
- **Professional**: Deep blue secondary builds trust with brands
- **Accessible**: High contrast ratios for readability
- **Consistent**: Color usage follows iOS Human Interface Guidelines

---

## Layout Specifications

### Safe Area & Margins
- All screens use `ScreenContainer` with `edges={["top", "left", "right"]}`
- Content padding: 16px horizontal, 12px vertical between sections
- Tab bar handled by Expo Router (bottom safe area)

### Typography
- **Heading 1**: 32px, bold (screen titles)
- **Heading 2**: 24px, semibold (section titles)
- **Heading 3**: 18px, semibold (card titles)
- **Body**: 16px, regular (main content)
- **Caption**: 14px, regular (secondary text)
- **Small**: 12px, regular (metadata, timestamps)

### Component Spacing
- **Section gap**: 24px
- **Card gap**: 12px
- **List item height**: 80-100px
- **Button height**: 48px
- **Input field height**: 48px

### Navigation
- **Tab Bar**: 5 tabs (Home, Marketplace, Submissions, Profile, Settings)
- **Tabs vary by role**: Artist, Brand, Admin have different tab configurations
- **Back button**: Always available in navigation header
- **Deep linking**: Support OAuth callback and campaign/submission deep links

---

## Interaction Patterns

### Press Feedback
- **Primary buttons**: Scale 0.97 + light haptic
- **List items**: Opacity 0.7 on press
- **Icon buttons**: Opacity 0.6 on press

### Loading States
- **Skeleton loaders**: Show placeholder content while loading
- **Spinners**: Centered spinner for full-screen loads
- **Pull-to-refresh**: Supported on list screens

### Empty States
- **No submissions**: Show illustration + "Start by uploading music" CTA
- **No campaigns**: Show illustration + "Check back soon" message
- **No results**: Show search icon + "Try different filters"

### Error Handling
- **Network errors**: Retry button + offline indicator
- **Validation errors**: Inline error messages under form fields
- **Upload failures**: Toast notification with retry option

---

## Data Models

### User
- `id`: number (primary key)
- `openId`: string (OAuth ID)
- `name`: string
- `email`: string
- `role`: "artist" | "brand" | "admin"
- `profilePicture`: string (URL)
- `bio`: string
- `verified`: boolean
- `createdAt`: timestamp
- `updatedAt`: timestamp

### Artist Profile
- `userId`: number (FK)
- `genre`: string[]
- `moods`: string[]
- `socialLinks`: object
- `bankAccount`: string (encrypted)
- `totalEarnings`: number

### Brand Profile
- `userId`: number (FK)
- `companyName`: string
- `logo`: string (URL)
- `website`: string
- `industry`: string
- `totalBudget`: number

### Campaign
- `id`: number (primary key)
- `brandId`: number (FK)
- `title`: string
- `description`: string
- `budget`: number
- `spotsAvailable`: number
- `deadline`: timestamp
- `requirements`: string
- `status`: "draft" | "active" | "closed" | "completed"
- `createdAt`: timestamp

### Submission
- `id`: number (primary key)
- `artistId`: number (FK)
- `campaignId`: number (FK, nullable for standalone submissions)
- `trackFile`: string (S3 URL)
- `title`: string
- `genre`: string
- `mood`: string[]
- `description`: string
- `status`: "pending" | "accepted" | "rejected" | "withdrawn"
- `createdAt`: timestamp

### Application
- `id`: number (primary key)
- `artistId`: number (FK)
- `campaignId`: number (FK)
- `submissionId`: number (FK)
- `status`: "pending" | "accepted" | "rejected"
- `appliedAt`: timestamp
- `reviewedAt`: timestamp (nullable)
- `feedback`: string (nullable)

---

## Technical Considerations

### File Upload
- **Supported formats**: MP3, WAV, FLAC
- **Max file size**: 50MB
- **Upload method**: S3 via presigned URLs
- **Progress tracking**: Show upload progress bar

### Audio Playback
- **Player**: Use `expo-audio` for playback
- **Controls**: Play/pause, seek, volume
- **Waveform**: Optional visual waveform display

### State Management
- **Local state**: React Context + AsyncStorage for user session
- **Server state**: tRPC + React Query for API data
- **Persistence**: AsyncStorage for offline support

### Performance
- **List optimization**: Use FlatList with pagination
- **Image optimization**: Use expo-image with caching
- **Code splitting**: Lazy load admin/brand screens

### Security
- **Authentication**: OAuth via Manus
- **Token storage**: expo-secure-store on native, HTTP-only cookies on web
- **API validation**: Zod schemas on backend
- **File validation**: Check MIME type and file size on client and server

---

## Accessibility

- **Color contrast**: WCAG AA compliant (4.5:1 minimum)
- **Touch targets**: 48px minimum for interactive elements
- **Text sizing**: Support system font scaling
- **Haptic feedback**: Optional, respects user preferences
- **Screen reader support**: Semantic HTML structure, ARIA labels

---

## Deliverables Checklist

- [ ] Authentication flow (OAuth login)
- [ ] Artist home and submission screens
- [ ] Campaign marketplace and detail screens
- [ ] Brand dashboard and campaign management
- [ ] Admin dashboard and moderation tools
- [ ] File upload with S3 integration
- [ ] Audio playback and preview
- [ ] Payment system integration
- [ ] Analytics tracking
- [ ] Push notifications
- [ ] Settings and profile management
- [ ] Offline support with AsyncStorage
- [ ] End-to-end testing
