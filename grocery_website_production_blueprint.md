# Production Blueprint for a Blinkit-Style Grocery Delivery Website

Version: 1.0  
Audience: Founder / solo developer / IDE AI agent  
Goal: Build a real production-grade grocery ecommerce platform with fast ordering, secure auth, admin operations, delivery flow, and scalable architecture.

---

## 1) Product Goal

Build a full grocery delivery platform similar in workflow to Blinkit / Instamart style products:

- Customers browse groceries by category
- Search and filter products fast
- Add items to cart
- Choose address and delivery slot or instant delivery
- Pay online or Cash on Delivery where supported
- Track order status
- Reorder previous purchases
- Receive notifications for order updates
- Admin manages products, pricing, stock, orders, refunds, coupons, banners, users, and delivery zones

This document is meant to act like a **master execution plan** for an AI coding assistant and for you.

---

## 2) Core Business Model Assumptions

The site can support one or more of these models:

1. **Single warehouse model**
   - easiest to launch
   - one inventory source
   - one city / one zone first

2. **Dark store / micro-warehouse model**
   - multiple stores
   - stock differs by location
   - products shown based on serviceable pincode / geolocation

3. **Marketplace model**
   - multiple vendors
   - much more complex
   - not recommended for version 1

**Recommendation for v1:** Start with **single warehouse or single-city dark store model**.

---

## 3) What Must Be Top Priority

These are the highest priority systems. Build them first and build them well.

### P0: absolutely critical
- user authentication
- session security
- product catalog
- product inventory and stock control
- cart
- checkout
- address management
- payment integration
- order placement
- order status tracking
- admin dashboard
- image upload and asset management
- search and filters
- security hardening
- logging and monitoring
- backups
- error handling
- responsive mobile-first UI

### P1: very important
- coupons and promotions
- wishlist
- reorder
- notification system
- delivery zones and serviceability
- estimated delivery time
- reviews and ratings
- tax and invoice generation
- cancellation and refund flows

### P2: later
- subscriptions
- loyalty points
- referrals
- AI recommendations
- multilingual support
- advanced analytics
- warehouse picking dashboard
- delivery partner app/panel

---

## 4) Recommended Tech Stack

Because you are already close to TypeScript / Express / MongoDB, this is a strong production path.

### Frontend
- Next.js
- TypeScript
- Tailwind CSS
- React Query or TanStack Query
- Zustand or Redux Toolkit for local/global state
- Form validation with Zod + React Hook Form

### Backend
- Node.js
- Express.js or NestJS
- TypeScript
- Zod for request validation
- JWT access token + refresh token strategy or server sessions
- Helmet for security headers
- Rate limiting
- Structured logging with Pino
- Background jobs with BullMQ + Redis

### Database
- MongoDB with Mongoose  
or  
- PostgreSQL with Prisma

**Recommendation:**  
If you want simpler flexible catalog work, MongoDB is fine.  
If you want strong relational order/payment/reporting flows, PostgreSQL is stronger long-term.

For a serious commerce platform, **PostgreSQL is often the cleaner production choice**.  
If you already know MongoDB well, you can still ship successfully with MongoDB.

### Cache / queue
- Redis
- BullMQ for background jobs

### File / image storage
- Cloudinary for easiest image handling  
or
- AWS S3 + CloudFront for more control

### Payments
- Stripe / Razorpay / PayPal depending on region

### Deployment
- Frontend: Vercel
- Backend: Railway / Render / AWS ECS / Fly.io / DigitalOcean
- Database: managed database provider
- Redis: Upstash / Redis Cloud / managed Redis

### Monitoring
- Sentry for errors
- Better Stack / Datadog / Grafana stack for logs and alerts
- Uptime monitoring

---

## 5) High-Level System Architecture

```text
Customer Browser / Mobile Web
        |
        v
   Next.js Frontend
        |
        v
 API Gateway / Backend (Node.js, Express, TS)
        |
  --------------------------------------------
  |            |             |               |
  v            v             v               v
Database     Redis        Storage         Payment Gateway
Products     Cache        Product images  Stripe/Razorpay
Users        Queue        Banners         Webhooks
Orders       Sessions
Inventory
```

### Key architecture rules
- frontend must never be the source of truth
- inventory and pricing must come from backend
- payment must be verified on backend
- stock must be revalidated at checkout
- admin operations must be role-protected
- logs must exist for every sensitive action

---

## 6) Main User Roles

### Customer
- browse
- search
- login/signup
- manage profile
- add address
- add to cart
- checkout
- place order
- track order
- cancel eligible order
- request refund
- reorder
- review products

### Admin
- manage products
- manage categories
- manage inventory
- manage orders
- manage users
- manage coupons
- manage banners
- manage delivery settings
- manage refunds
- view analytics
- manage support tickets

### Manager / Staff
- limited admin access
- order processing
- stock updates
- customer support

### Delivery Operator
- order assignment
- pickup / out for delivery / delivered updates

---

## 7) Product Modules to Build

## 7.1 Customer-facing modules

### Authentication
- register
- login
- logout
- refresh session
- forgot password
- reset password
- email verification
- phone OTP login (optional)
- change password
- session management
- device/session listing (optional but good)

### Catalog
- homepage
- categories
- subcategories
- featured products
- popular products
- offer banners
- product list page
- product detail page

### Search
- instant search suggestions
- typo tolerance later
- category-aware search
- brand search
- recent searches

### Filters
- category
- price range
- brand
- rating
- stock availability
- discount
- vegetarian / organic / fresh / dairy / etc depending on product types

### Cart
- add item
- update quantity
- remove item
- save for later
- apply coupon
- minimum order validation
- delivery fee estimation
- stock validation

### Checkout
- choose address
- choose delivery time
- choose payment method
- tax breakdown
- coupon application
- final stock recheck
- place order
- payment verification
- order confirmation

### Account
- profile
- saved addresses
- saved cards if payment processor supports tokenized methods
- order history
- invoices
- wishlist
- reorder
- help/support

### Order tracking
- order placed
- confirmed
- packed
- out for delivery
- delivered
- cancelled
- refunded

---

## 7.2 Admin modules

### Admin authentication
- separate admin login
- role-based access control
- MFA for admin accounts strongly recommended

### Product management
- create product
- edit product
- archive product
- bulk upload products
- upload multiple images
- set thumbnail
- product SEO fields
- tags
- category mapping

### Inventory management
- stock quantity
- stock reservation
- low stock alerts
- backorder control
- warehouse-specific stock later

### Pricing and promotions
- base price
- sale price
- discount rules
- coupons
- promo banners
- flash sales

### Order management
- order list
- order details
- status changes
- refund processing
- cancellation approval rules
- packing workflow

### User management
- view users
- block suspicious users
- handle abuse / fraud review
- support actions with audit logs

### Content management
- homepage banners
- category banners
- FAQ
- policies
- terms
- delivery zones

### Reports
- sales
- top products
- abandoned carts
- coupon usage
- order conversion
- failed payments
- refund rates

---

## 8) Data Design: What Goes in DB and What Does Not

## 8.1 Database stores
- user records
- hashed passwords
- product metadata
- pricing
- inventory counts
- order records
- cart records or cart snapshots
- address records
- coupons
- payment references
- audit logs
- image URLs
- delivery zones
- notifications
- support tickets

## 8.2 Cloud storage stores
- product images
- banners
- invoice PDFs if generated as files
- exported CSV files
- optional user-uploaded documents

## 8.3 Frontend stores
- temporary UI state
- local cart only as cache or guest mode
- recently viewed products
- display preferences

### Rule
**Never trust frontend values for price, totals, stock, roles, discounts, or payment success.**

---

## 9) Suggested Database Collections / Tables

Below is a practical data model.

## 9.1 Users
Fields:
- id
- name
- email
- phone
- passwordHash
- role
- isEmailVerified
- isPhoneVerified
- status
- defaultAddressId
- lastLoginAt
- createdAt
- updatedAt

## 9.2 UserSessions
Fields:
- id
- userId
- refreshTokenHash or sessionId
- deviceInfo
- ipAddress
- userAgent
- expiresAt
- revokedAt
- createdAt

## 9.3 Addresses
Fields:
- id
- userId
- fullName
- phone
- line1
- line2
- landmark
- city
- state
- country
- postalCode
- latitude
- longitude
- type
- isDefault

## 9.4 Categories
Fields:
- id
- name
- slug
- description
- imageUrl
- parentCategoryId
- sortOrder
- isActive

## 9.5 Brands
Fields:
- id
- name
- slug
- logoUrl
- isActive

## 9.6 Products
Fields:
- id
- name
- slug
- shortDescription
- fullDescription
- sku
- barcode
- categoryId
- brandId
- tags
- unit
- weight
- sizeLabel
- images[]
- thumbnailUrl
- basePrice
- salePrice
- currency
- taxRate
- stockQuantity
- lowStockThreshold
- isActive
- isFeatured
- searchKeywords
- seoTitle
- seoDescription
- createdAt
- updatedAt

## 9.7 InventoryMovements
Fields:
- id
- productId
- type
- quantityChange
- reason
- orderId
- performedBy
- createdAt

## 9.8 Carts
Fields:
- id
- userId or guestId
- items[]
- couponCode
- subtotal
- discountAmount
- deliveryFee
- taxAmount
- grandTotal
- updatedAt

Each cart item:
- productId
- quantity
- unitPriceSnapshot
- salePriceSnapshot
- itemTotalSnapshot

## 9.9 Orders
Fields:
- id
- orderNumber
- userId
- addressSnapshot
- itemsSnapshot[]
- pricingSnapshot
- couponSnapshot
- paymentMethod
- paymentStatus
- orderStatus
- fulfillmentStatus
- deliverySlot
- notes
- placedAt
- cancelledAt
- deliveredAt

## 9.10 Payments
Fields:
- id
- orderId
- provider
- providerPaymentId
- providerOrderId
- amount
- currency
- status
- failureReason
- webhookEvents[]
- createdAt
- updatedAt

## 9.11 Coupons
Fields:
- id
- code
- description
- type
- value
- minOrderAmount
- maxDiscountAmount
- usageLimit
- usagePerUser
- startsAt
- endsAt
- isActive

## 9.12 Reviews
Fields:
- id
- userId
- productId
- orderId
- rating
- comment
- images[]
- isApproved
- createdAt

## 9.13 Notifications
Fields:
- id
- userId
- type
- channel
- payload
- sentAt
- status

## 9.14 AuditLogs
Fields:
- id
- actorId
- actorRole
- action
- entityType
- entityId
- oldValue
- newValue
- ipAddress
- createdAt

---

## 10) Product Images: Correct Production Strategy

### Best practice
- upload original images to Cloudinary or S3
- transform / resize / optimize through CDN layer
- store only URLs and metadata in database

### Store these in DB
- originalUrl
- thumbnailUrl
- altText
- sortOrder
- width
- height
- format

### Do not
- store raw image binary in DB unless there is a very specific need
- hardcode product catalog in frontend for production

### Image rules
- product list image size optimized
- webp / avif where supported
- lazy load images
- generate multiple sizes
- compress without ruining quality
- include alt text

---

## 11) Authentication and Session Strategy

This part is critical.

## Recommended auth model for web app
Use:
- short-lived access token
- long-lived refresh token
- refresh token stored in secure cookie
- rotate refresh tokens
- revoke on logout
- hash refresh tokens in database if stored server-side
- optional session store in Redis / DB

Alternative:
- fully server-side sessions using secure cookies and Redis

### Best recommendation for your use case
For a grocery website, **HTTP-only cookie based auth** is usually cleaner and safer than storing tokens in localStorage.

### Why
- protects better against token theft via JavaScript in XSS scenarios
- simpler browser session behavior
- easier logout and refresh handling

### Cookie rules
- HttpOnly
- Secure
- SameSite=Lax for normal same-site web app flows
- SameSite=None only if you truly need cross-site behavior and then Secure is required
- short expiry for access session where relevant

### Login flow
1. user submits email/phone + password
2. backend validates credentials
3. backend checks account state
4. backend issues session/access token
5. backend sets secure cookie
6. backend creates session record
7. frontend fetches current user profile from backend

### Logout flow
1. client calls logout endpoint
2. backend revokes refresh token/session
3. backend clears cookies
4. frontend clears cached user/cart state
5. all protected routes require re-authentication

### Forgot password flow
1. user enters email/phone
2. backend sends reset link / OTP
3. reset token must be single-use and short-lived
4. after reset, revoke old sessions if policy requires
5. send security notification

### Email verification
- generate one-time token
- short expiry
- use signed link
- mark email verified after successful validation

### Admin auth rules
- separate admin access path
- stricter rate limits
- MFA recommended
- IP allowlisting optional for internal admin tools
- session timeout shorter than customer sessions

---

## 12) Security Requirements

This is non-negotiable for production.

## 12.1 Password rules
- hash with Argon2id or bcrypt with strong cost
- never store plain passwords
- enforce minimum password policy
- block common weak passwords if possible
- rate limit login attempts
- lock or challenge after repeated failures
- do not reveal whether email exists during login / reset

## 12.2 Session security
- rotate refresh tokens
- invalidate sessions on logout
- regenerate session after login to reduce session fixation risk
- allow admin to revoke suspicious sessions
- track IP and user-agent carefully, but do not over-block legitimate users

## 12.3 CSRF protection
If using cookie-based auth:
- implement CSRF protection for state-changing requests
- combine SameSite cookies with CSRF token strategy where needed

## 12.4 XSS protection
- sanitize user-generated content
- escape output in templates / frontend rendering
- use Content Security Policy where possible
- never trust review text or admin-entered HTML

## 12.5 Injection protection
- validate all input
- use ORM / query-safe patterns
- never concatenate raw DB queries from user input
- validate sort/filter fields against allowlists

## 12.6 Authorization
- enforce authorization on backend, not frontend
- customer cannot access admin routes
- staff permissions must be role-based
- check ownership for user resources like orders, addresses, reviews

## 12.7 Rate limiting
Apply rate limits to:
- login
- register
- forgot password
- OTP verify
- coupon apply
- search if abused
- payment verification endpoints
- admin APIs

## 12.8 Secure headers
Use security headers such as:
- Content-Security-Policy
- X-Frame-Options or frame-ancestors CSP
- X-Content-Type-Options
- Referrer-Policy
- Strict-Transport-Security in production HTTPS environments

## 12.9 Transport security
- HTTPS everywhere
- redirect HTTP to HTTPS
- secure cookies only over HTTPS
- never expose secrets in frontend

## 12.10 Secrets management
- store secrets in environment variables or secret manager
- rotate payment/webhook/API secrets
- separate dev/stage/prod secrets
- never commit secrets to git

## 12.11 Webhooks
Payment and external webhooks must:
- verify provider signature
- log raw payload reference
- be idempotent
- safely retry
- never trust webhook body without signature verification

## 12.12 Audit logging
Audit these actions:
- admin login
- role changes
- product changes
- inventory changes
- refund decisions
- coupon changes
- user block/unblock
- password reset completion
- payment reconciliation actions

## 12.13 Fraud controls
- repeated failed payments
- suspicious coupon abuse
- too many orders from same device
- mismatch between billing and delivery risk signals
- COD abuse
- refund abuse
- velocity checks

---

## 13) Payment Flow Design

### Rules
- payment amount is calculated on backend
- frontend displays numbers but backend is source of truth
- order should not become paid only from frontend success callback
- use payment gateway webhook to confirm final state when supported

### Recommended flow
1. client sends checkout request
2. backend validates address, stock, coupon, totals
3. backend creates pending order
4. backend creates payment intent/order with provider
5. client completes payment UI
6. backend verifies provider callback / webhook
7. backend marks payment paid
8. backend confirms order
9. backend decrements committed stock if not already reserved
10. user sees confirmation

### Payment states
- pending
- authorized
- paid
- failed
- refunded
- partially_refunded
- cancelled

### Important
Use **idempotency** for payment-related endpoints so duplicate requests do not create duplicate orders.

---

## 14) Inventory and Stock Rules

Inventory bugs destroy ecommerce trust. Be serious here.

### Requirements
- stock visible on product page
- prevent overselling
- reserve stock during checkout or payment window if needed
- release reservation on failure / timeout
- write inventory movement logs

### Recommended strategy
- when user adds to cart: soft validate stock
- when entering checkout: revalidate
- when placing order: reserve or decrement atomically
- if payment fails: release reserved stock

### Need atomic handling
Inventory updates must be transaction-safe or designed to avoid race conditions.

---

## 15) Cart Design

### Guest cart
- support local guest cart
- merge guest cart into user cart after login

### Logged-in cart
- persist on backend
- sync on multiple devices where possible

### Rules
- backend recalculates all totals
- cart item price should be snapshot-friendly but checkout always revalidates
- out-of-stock items should be flagged before order placement

---

## 16) Delivery and Serviceability

### v1
- service by pincode / postal code
- store delivery fee rules
- set minimum order amount
- estimated delivery window

### Later
- GPS-based zone polygon matching
- rider assignment
- live map tracking

### Delivery rules
- address must be validated
- non-serviceable areas blocked before checkout
- fees and availability depend on zone

---

## 17) Search and Catalog Performance

### v1
- indexed DB fields
- text search on product name, brand, keywords, category
- caching popular category pages

### Later
- Elastic / Meilisearch / Typesense / Algolia
- autocomplete
- typo tolerance
- synonyms
- ranking by popularity and conversion

### Frontend performance rules
- server-side rendering or hybrid rendering for key pages
- image optimization
- code splitting
- skeleton loaders
- pagination or infinite scroll carefully
- cache category APIs
- debounce search

---

## 18) API Design Principles

### General rules
- REST or clean modular API
- version your API
- validate every request body and query param
- standard response format
- standard error format
- correlation/request IDs for debugging

### Example route groups
```text
/auth
  POST /register
  POST /login
  POST /logout
  POST /refresh
  POST /forgot-password
  POST /reset-password
  GET  /me

/products
  GET /products
  GET /products/:slug
  GET /categories
  GET /brands

/cart
  GET /cart
  POST /cart/items
  PATCH /cart/items/:id
  DELETE /cart/items/:id
  POST /cart/apply-coupon

/checkout
  POST /checkout/validate
  POST /checkout/create-order

/orders
  GET /orders
  GET /orders/:id
  POST /orders/:id/cancel

/payments
  POST /payments/create-intent
  POST /payments/webhook

/admin/products
/admin/orders
/admin/users
/admin/coupons
/admin/inventory
/admin/reports
```

### Error format example
```json
{
  "success": false,
  "code": "OUT_OF_STOCK",
  "message": "One or more products are no longer available.",
  "details": {}
}
```

---

## 19) Admin Access Control

Use RBAC.

### Roles
- super_admin
- admin
- manager
- support
- inventory_staff
- delivery_staff

### Permissions example
- product.read
- product.write
- inventory.write
- orders.read
- orders.update
- refunds.process
- users.block
- reports.read

### Rule
Never rely only on UI hiding.  
Every admin API must verify permission on backend.

---

## 20) Notifications

Channels:
- email
- SMS
- push later
- WhatsApp later if regionally relevant and compliant

Send notifications for:
- signup verification
- password reset
- order placed
- payment success/failure
- order packed
- out for delivery
- delivered
- cancelled
- refund processed

Use background jobs for notification sending.

---

## 21) Logging, Monitoring, and Ops

### Must-have
- structured logs
- request IDs
- error tracking
- uptime checks
- alerting for payment webhook failures
- alerting for 5xx spikes
- slow query monitoring
- login abuse monitoring

### Log categories
- auth logs
- admin action logs
- order lifecycle logs
- payment logs
- inventory mutation logs
- background job logs

### Do not log
- passwords
- full card data
- raw secrets
- full tokens
- sensitive PII more than necessary

---

## 22) Backup and Disaster Recovery

### Requirements
- automated DB backups
- restore testing
- versioned image storage if possible
- recovery plan for accidental admin deletion
- data retention policy

### Environment separation
- dev
- staging
- production

Never test destructive things directly in production.

---

## 23) CI/CD and Release Process

### Pipeline should include
- lint
- typecheck
- tests
- build
- security checks
- environment validation
- migration step
- deploy
- smoke tests

### Branch strategy
- main
- develop optional
- feature branches
- protected main branch

### Required checks before merge
- no secrets
- tests passing
- PR review
- build successful

---

## 24) Testing Strategy

### Unit tests
- utility functions
- pricing logic
- coupon logic
- auth services
- inventory functions

### Integration tests
- login/logout
- refresh token flow
- add to cart
- checkout validation
- payment webhook handling
- admin permissions

### End-to-end tests
- signup to order placement
- failed payment recovery
- reorder flow
- admin product creation
- stock update flow

### Security tests
- auth bypass attempts
- IDOR checks
- CSRF coverage
- XSS payload tests
- rate-limit behavior
- admin privilege boundary tests

---

## 25) SEO and Growth Basics

Even though this is an app-like experience, SEO still matters.

### Important
- category pages indexable
- product pages indexable where useful
- unique slugs
- meta title / description
- structured data later
- sitemap
- robots.txt
- canonical URLs

### Not highest priority for first secure launch
Do not let SEO work delay commerce core or security.

---

## 26) Accessibility and UX

### Must-have
- keyboard navigation
- proper labels
- alt text
- color contrast
- mobile-friendly buttons
- readable checkout forms
- address autofill support where possible
- clear error states

### UX priorities
- search first
- fast category browsing
- cart always reachable
- clear stock messaging
- clear delivery fee
- one-page or low-friction checkout
- strong trust indicators

---

## 27) Suggested Build Phases

## Phase 1: foundation
- repo setup
- frontend shell
- backend setup
- DB schema
- auth base
- roles
- secure cookies
- environment config
- logging
- CI/CD basic

## Phase 2: catalog
- categories
- products
- images
- search
- filters
- product detail page

## Phase 3: cart and checkout
- cart APIs
- address book
- coupon engine basic
- checkout validation
- order creation

## Phase 4: payment and order lifecycle
- payment gateway
- webhook verification
- order status flow
- email notifications

## Phase 5: admin panel
- product CRUD
- inventory CRUD
- order dashboard
- coupon management
- banner management

## Phase 6: hardening
- rate limits
- CSRF protection
- audit logs
- monitoring
- backup checks
- abuse controls
- E2E tests

## Phase 7: growth features
- wishlist
- reorder
- reviews
- offers
- analytics dashboard

---

## 28) Exact Priority Order for You

If you want the smartest execution order, do it like this:

1. auth + session security
2. DB schema and product model
3. product image upload pipeline
4. category/product APIs
5. customer product pages
6. cart
7. address management
8. checkout validation
9. order creation
10. payment integration
11. webhook verification
12. order tracking
13. admin product management
14. inventory control
15. coupon system
16. monitoring/logging
17. notifications
18. security hardening sweep
19. tests
20. deployment polish

---

## 29) What the IDE AI Agent Should Build as Separate Task Buckets

Use these as implementation tickets.

### Bucket A: project foundation
- initialize frontend and backend repos
- configure TypeScript
- setup ESLint/Prettier
- setup environment variable loading
- setup logger
- setup API error middleware
- setup validation layer
- setup Docker optionally
- setup CI

### Bucket B: auth
- user schema
- password hashing
- register endpoint
- login endpoint
- logout endpoint
- refresh endpoint
- forgot password
- reset password
- email verification
- protected route middleware
- role middleware
- secure cookie handling
- rate limiting on auth routes
- session persistence

### Bucket C: catalog
- category schema
- brand schema
- product schema
- admin create/edit product
- image upload integration
- product listing API
- product detail API
- search API
- filter API
- pagination

### Bucket D: cart and checkout
- cart schema
- cart endpoints
- coupon validation
- pricing engine
- address CRUD
- serviceability validation
- checkout validation endpoint

### Bucket E: orders and payments
- order schema
- payment schema
- create order endpoint
- payment provider integration
- webhook endpoint
- order status transitions
- reorder endpoint
- invoice generation later

### Bucket F: admin panel
- admin auth screens
- dashboard metrics
- product CRUD UI
- order management UI
- inventory UI
- coupon UI
- banner UI
- user management UI
- audit logs viewer

### Bucket G: security and hardening
- CSRF protection
- CSP and security headers
- RBAC enforcement audit
- input validation audit
- rate limiting
- brute force protections
- suspicious behavior logging
- secret scanning in CI
- dependency review
- backup automation notes

### Bucket H: quality
- unit tests
- integration tests
- E2E tests
- monitoring
- Sentry
- performance profiling
- lighthouse basics
- accessibility review

---

## 30) Practical Security Checklist

Use this before launch.

### Authentication
- [ ] passwords hashed securely
- [ ] login rate limited
- [ ] refresh/session revoked on logout
- [ ] forgot password uses one-time short-lived token
- [ ] email verification implemented
- [ ] admin MFA enabled or planned
- [ ] session rotation after login

### Cookies / sessions
- [ ] HttpOnly cookies
- [ ] Secure cookies in production
- [ ] SameSite configured intentionally
- [ ] CSRF protection for state-changing actions
- [ ] session expiry and revocation working

### API
- [ ] input validation everywhere
- [ ] output errors sanitized
- [ ] auth required on protected routes
- [ ] authorization checks on every sensitive route
- [ ] IDOR tested
- [ ] request size limits configured
- [ ] rate limiting added

### App security
- [ ] helmet/security headers configured
- [ ] CSP reviewed
- [ ] file upload validation in place
- [ ] image MIME/type checks
- [ ] admin routes protected
- [ ] audit logs enabled
- [ ] secrets not in repo

### Payments
- [ ] webhook signature verification
- [ ] idempotency keys
- [ ] backend verifies paid state
- [ ] duplicate order prevention
- [ ] refund paths controlled

### Operations
- [ ] backups configured
- [ ] monitoring active
- [ ] error alerts active
- [ ] staging environment exists
- [ ] restore procedure documented

---

## 31) Common Mistakes to Avoid

- storing auth tokens in localStorage without thinking through XSS risk
- trusting frontend totals
- reducing stock only on frontend events
- marking orders paid from client callback alone
- no webhook verification
- weak admin auth
- no audit logs
- no rate limiting on login and OTP endpoints
- no request validation
- too much logic inside frontend
- hardcoding products in frontend
- storing product image binaries directly in DB
- no idempotency on order/payment endpoints
- no handling for race conditions in stock
- mixing dev and prod secrets
- skipping staging
- no test coverage for checkout/payment flows

---

## 32) Suggested Non-Functional Targets

These are healthy goals, not hard laws.

- homepage usable under poor mobile network conditions
- category page API p95 reasonably fast
- add-to-cart interaction feels instant
- checkout protected from duplicate submits
- 99.9% uptime target later
- logs searchable
- images optimized
- Lighthouse and Core Web Vitals reviewed for important pages

---

## 33) Final Recommended Launch Scope

### Launch MVP that still feels real
- secure auth
- category/product browsing
- product search
- cart
- addresses
- checkout
- online payment
- order history
- order tracking
- admin product management
- admin inventory management
- coupon basics
- notifications
- logs + monitoring
- secure deployment

### Do not wait for these to launch
- loyalty points
- live rider map
- advanced recommendations
- complex vendor marketplace
- multilingual
- elaborate referral systems

Ship a clean secure core first.

---

## 34) One-Line Direction for the AI IDE Agent

Build the system as a secure, API-first, role-based grocery ecommerce platform where the backend is the source of truth for products, stock, pricing, sessions, checkout, and payments; images live in cloud storage, sensitive actions are audited, and all customer/admin flows are protected by validation, authorization, logging, and monitoring.

---

## 35) Implementation Recommendation for Your Stack

If I were choosing for you right now:

### Strong practical stack
- Next.js frontend
- Node.js + Express + TypeScript backend
- PostgreSQL + Prisma  
or MongoDB + Mongoose if you want to stay close to what you know
- Redis
- Cloudinary
- Razorpay or Stripe
- JWT/session via HTTP-only cookies
- Zod validation
- Pino logging
- Sentry monitoring
- Vercel frontend + managed backend host

### Best first security defaults
- HttpOnly + Secure cookie auth
- refresh token rotation or server sessions
- Argon2id password hashing
- CSRF protection
- strict validation
- RBAC
- rate limiting
- webhook verification
- audit logging
- HTTPS only in production

---

## 36) Notes From Current Security Guidance

This blueprint aligns with current OWASP and MDN guidance, including:
- OWASP ASVS 5.0.0 being the current stable ASVS release
- OWASP Top 10 2025 being the current released OWASP Top 10
- OWASP guidance on robust authentication, authorization, and session management
- MDN guidance to use Secure and HttpOnly on sensitive cookies and to treat SameSite intentionally
- modern browser behavior where SameSite=None requires Secure

References:
- OWASP ASVS: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Top 10: https://owasp.org/www-project-top-ten/
- OWASP Authentication Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP Authorization Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html
- OWASP Session Management Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- MDN Set-Cookie: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie
- MDN Secure cookie configuration: https://developer.mozilla.org/en-US/docs/Web/Security/Practical_implementation_guides/Cookies

---

## 37) What You Should Do Next

Best next action:
1. choose stack: MongoDB or PostgreSQL
2. lock auth method: secure cookie sessions vs token rotation
3. build product, category, cart, order schemas
4. setup Cloudinary image pipeline
5. start Phase 1 and Phase 2 before touching fancy UI

If you want deeper help after this, the next best artifact would be:
- detailed folder structure
- database schema file
- API contract spec
- step-by-step sprint plan
- admin panel route map
- security middleware checklist for Express
