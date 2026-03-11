# NewMusoPlug Backend Enhancements

## Current Status

The backend is production-ready with:
- ✅ tRPC API with 40+ endpoints
- ✅ PostgreSQL database with 10 tables
- ✅ Stripe payment infrastructure
- ✅ Firebase notifications setup
- ✅ OAuth authentication
- ✅ Drizzle ORM with migrations

## Priority Enhancements

### 1. Error Handling & Logging (CRITICAL)

**Current State**: Basic error handling in routes

**Enhancements Needed**:
- Centralized error handler with proper HTTP status codes
- Structured logging with Winston or Pino
- Error tracking with Sentry
- Request/response logging middleware
- Custom error types for different scenarios

**Implementation**:
```typescript
// server/error-handler.ts
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code: string
  ) {
    super(message);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message, 'VALIDATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(404, `${resource} not found`, 'NOT_FOUND');
  }
}
```

### 2. Rate Limiting & Security (CRITICAL)

**Current State**: No rate limiting

**Enhancements Needed**:
- Rate limiting per user/IP
- DDoS protection
- Request validation
- CORS configuration
- Security headers (HSTS, CSP, X-Frame-Options)
- Input sanitization

**Implementation**:
```typescript
// server/middleware/rate-limit.ts
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests, please try again later',
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // limit login attempts
  skipSuccessfulRequests: true,
});
```

### 3. File Upload Security (CRITICAL)

**Current State**: Basic file upload infrastructure

**Enhancements Needed**:
- File type validation (whitelist only audio/video)
- File size limits (25MB audio, 200MB video)
- Virus scanning with ClamAV
- Malware detection
- Secure file naming
- S3 bucket security configuration
- Signed URLs for downloads

**Implementation**:
```typescript
// server/file-service.ts
export async function validateAndUploadFile(
  file: Express.Multer.File,
  userId: number
): Promise<string> {
  // Validate file type
  const allowedMimes = ['audio/mpeg', 'audio/wav', 'audio/flac', 'video/mp4'];
  if (!allowedMimes.includes(file.mimetype)) {
    throw new ValidationError('Invalid file type');
  }

  // Validate file size
  const maxSize = file.mimetype.startsWith('audio') ? 25 * 1024 * 1024 : 200 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new ValidationError('File size exceeds limit');
  }

  // Scan for viruses
  await scanFileForViruses(file.path);

  // Upload to S3
  const key = `${userId}/${Date.now()}-${sanitizeFilename(file.originalname)}`;
  return uploadToS3(file.path, key);
}
```

### 4. Database Optimization (HIGH)

**Current State**: Basic schema with relationships

**Enhancements Needed**:
- Add database indexes on frequently queried columns
- Optimize queries with proper joins
- Add query caching layer (Redis)
- Implement pagination for large datasets
- Add database connection pooling
- Monitor slow queries

**Indexes to Add**:
```typescript
// drizzle/schema.ts
export const users = mysqlTable('users', {
  // ... fields
}, (table) => ({
  emailIdx: index('email_idx').on(table.email),
  roleIdx: index('role_idx').on(table.role),
}));

export const submissions = mysqlTable('submissions', {
  // ... fields
}, (table) => ({
  userIdIdx: index('user_id_idx').on(table.userId),
  statusIdx: index('status_idx').on(table.status),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}));
```

### 5. Caching Strategy (HIGH)

**Current State**: No caching

**Enhancements Needed**:
- Redis cache for frequently accessed data
- Cache invalidation strategy
- Session caching
- Query result caching
- Cache warming on startup

**Implementation**:
```typescript
// server/cache.ts
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export async function getCampaigns(page: number = 1) {
  const cacheKey = `campaigns:${page}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);

  // Query database
  const campaigns = await db.getCampaigns(page);

  // Cache for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(campaigns));

  return campaigns;
}
```

### 6. Monitoring & Analytics (HIGH)

**Current State**: Basic event logging

**Enhancements Needed**:
- Application performance monitoring (APM)
- Error tracking and alerting
- Database performance monitoring
- API endpoint metrics
- User behavior analytics
- Custom dashboards

**Implementation**:
```typescript
// server/monitoring.ts
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// Track custom metrics
export function trackMetric(name: string, value: number, tags?: Record<string, string>) {
  Sentry.captureMessage(`Metric: ${name}=${value}`, 'info', { tags });
}
```

### 7. API Documentation (MEDIUM)

**Current State**: No API documentation

**Enhancements Needed**:
- OpenAPI/Swagger documentation
- API endpoint documentation
- Authentication guide
- Error code reference
- Rate limit documentation
- Example requests/responses

**Implementation**:
```typescript
// Use tRPC's built-in OpenAPI generation
import { generateOpenApiDocument } from 'trpc-openapi';

export const openApiDocument = generateOpenApiDocument(appRouter, {
  title: 'NewMusoPlug API',
  description: 'Music Production Platform API',
  version: '1.0.0',
  baseUrl: 'https://api.newmusoplug.com',
});
```

### 8. Testing (MEDIUM)

**Current State**: Basic test setup

**Enhancements Needed**:
- Unit tests for database functions
- Integration tests for API endpoints
- End-to-end tests for critical flows
- Performance tests
- Security tests

**Implementation**:
```typescript
// tests/api.test.ts
import { describe, it, expect } from 'vitest';
import { trpc } from '@/lib/trpc';

describe('Campaigns API', () => {
  it('should list campaigns', async () => {
    const campaigns = await trpc.campaigns.list.query();
    expect(Array.isArray(campaigns)).toBe(true);
  });

  it('should create campaign', async () => {
    const campaign = await trpc.campaigns.create.mutate({
      title: 'Test Campaign',
      description: 'Test',
      genre: 'Electronic',
      budget: 1000,
      creatorsNeeded: 5,
      deadline: new Date(),
    });
    expect(campaign.id).toBeDefined();
  });
});
```

### 9. Webhook Management (MEDIUM)

**Current State**: Stripe webhooks only

**Enhancements Needed**:
- Webhook retry logic
- Webhook signature verification
- Webhook event queue
- Dead letter queue for failed webhooks
- Webhook monitoring and alerting

**Implementation**:
```typescript
// server/webhooks.ts
export async function handleWebhook(event: any) {
  try {
    switch (event.type) {
      case 'submission.approved':
        await handleSubmissionApproved(event.data);
        break;
      case 'payment.completed':
        await handlePaymentCompleted(event.data);
        break;
    }
  } catch (error) {
    // Queue for retry
    await addToWebhookQueue(event);
    throw error;
  }
}
```

### 10. Scalability (MEDIUM)

**Current State**: Single instance

**Enhancements Needed**:
- Horizontal scaling support
- Load balancing
- Database replication
- Message queue (RabbitMQ/Kafka)
- Microservices architecture (optional)
- Container orchestration (Docker/Kubernetes)

## Implementation Priority

1. **Week 1**: Error Handling, Rate Limiting, File Upload Security
2. **Week 2**: Database Optimization, Caching, Monitoring
3. **Week 3**: API Documentation, Testing, Webhook Management
4. **Week 4**: Scalability, Performance Tuning, Security Audit

## Environment Variables Required

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/newmusoplug

# Redis
REDIS_URL=redis://localhost:6379

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# AWS S3
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=newmusoplug-uploads
AWS_REGION=us-east-1

# Firebase
FIREBASE_PROJECT_ID=...
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=...

# Monitoring
SENTRY_DSN=...
DATADOG_API_KEY=...

# Security
JWT_SECRET=...
CORS_ORIGIN=https://newmusoplug.com

# Email
SENDGRID_API_KEY=...
```

## Performance Targets

- API response time: < 200ms (p95)
- Database query time: < 100ms (p95)
- File upload: < 5s for 25MB file
- Cache hit rate: > 80%
- Error rate: < 0.1%
- Uptime: > 99.9%

## Security Checklist

- [ ] HTTPS enforced
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (using ORM)
- [ ] XSS protection headers
- [ ] CSRF tokens implemented
- [ ] Sensitive data encryption
- [ ] Secure password hashing
- [ ] API key rotation
- [ ] Security headers (HSTS, CSP, etc.)
- [ ] Regular security audits
- [ ] Penetration testing
- [ ] Dependency scanning

## Deployment Checklist

- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] Redis configured
- [ ] S3 bucket created and secured
- [ ] Stripe webhooks configured
- [ ] Firebase configured
- [ ] Monitoring setup (Sentry, Datadog)
- [ ] Email service configured
- [ ] SSL certificate installed
- [ ] Load balancer configured
- [ ] Backup strategy implemented
- [ ] Disaster recovery plan
- [ ] Logging aggregation setup
- [ ] Alert thresholds configured
