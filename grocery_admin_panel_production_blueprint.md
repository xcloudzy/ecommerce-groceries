# Production Blueprint for a Full Working Admin Panel
## Blinkit-Style Grocery Delivery Website

Version: 1.0  
Audience: Founder / developer / IDE AI agent  
Purpose: Define the full working state of the **admin panel** for a production-grade grocery ecommerce platform.

---

## 1) Goal of the Admin Panel

The admin panel is the **internal control center** of the platform.

It should allow authorized staff to:

- manage products
- review and approve submitted products
- manage inventory
- manage pricing and offers
- manage categories and brands
- manage users and staff
- manage orders and refunds
- manage delivery zones and serviceability
- manage banners and homepage content
- manage coupons and campaigns
- view analytics and reports
- monitor abuse, audit logs, and system health

This panel must be:
- secure
- role-based
- audit-friendly
- fast for staff workflows
- separate from the public customer UI

---

## 2) Recommended Architecture

## Best production setup
Use:

- customer frontend → `www.yoursite.com`
- admin frontend → `admin.yoursite.com`
- same backend API with strict role-based access control

### Why
- cleaner separation
- stronger security
- easier to lock down admin
- separate deploy pipeline if needed
- better performance for customer site

### Important rule
Even if admin is a separate frontend, **backend must always enforce permission checks**.

---

## 3) Admin Panel Principles

The admin panel should follow these rules:

- every page must require authentication
- every action must require permission
- sensitive changes must be logged
- dangerous actions must require confirmation
- no staff member should have more access than needed
- product publishing must be controlled
- pricing and stock changes must be traceable
- payment/refund actions must be constrained
- search and filters must exist on every major data-heavy page
- tables must support pagination
- actions should be recoverable where possible
- destructive actions should prefer soft delete/archive over hard delete

---

## 4) Role System for Admin Panel

Do not use just one “admin” role.

Use proper role separation.

## Recommended roles

### 1. `super_admin`
Can:
- manage all staff roles
- view all modules
- update platform settings
- override critical restrictions
- access audit logs
- manage admin accounts
- control security settings

### 2. `admin`
Can:
- manage products
- manage categories
- manage brands
- manage inventory
- manage orders
- manage coupons
- manage homepage content
- view reports

Cannot:
- assign super admin
- modify top-level security settings unless allowed
- manage privileged role system unless granted

### 3. `product_reviewer`
Can:
- see pending products
- approve / reject products
- request changes
- review product images and descriptions
- add moderation notes

Cannot:
- manage users
- change security settings
- process refunds
- manage admin staff

### 4. `inventory_manager`
Can:
- update stock
- view low stock alerts
- view product listings
- manage warehouse stock entries
- review inventory movement logs

Cannot:
- approve staff
- change roles
- process payments
- alter security settings

### 5. `order_manager`
Can:
- view orders
- update order status where allowed
- cancel eligible orders
- initiate refund requests or process based on permission
- assign packing/fulfillment actions

### 6. `support_staff`
Can:
- view user profiles
- view orders
- add support notes
- handle complaints
- assist with cancellations depending on policy

### 7. `marketing_manager`
Can:
- manage banners
- manage featured collections
- manage homepage sections
- create coupons
- create campaigns
- view campaign analytics

### 8. `finance_manager`
Can:
- view payment reports
- review refunds
- reconcile payment records
- export finance reports

---

## 5) Permission Model

Use permission-based access, not only role labels.

### Example permissions
- `dashboard.read`
- `product.read`
- `product.create`
- `product.update`
- `product.archive`
- `product.approve`
- `product.reject`
- `inventory.read`
- `inventory.update`
- `orders.read`
- `orders.update`
- `refund.process`
- `users.read`
- `users.block`
- `staff.manage`
- `coupons.manage`
- `banners.manage`
- `reports.read`
- `audit.read`
- `settings.manage`

### Rule
Frontend may hide actions, but backend must verify the actual permission.

---

## 6) Main Admin Panel Modules

A production admin panel should include these main sections:

1. Dashboard
2. Product moderation / review queue
3. Product management
4. Category management
5. Brand management
6. Inventory management
7. Orders management
8. Payments / refunds
9. Users / customers
10. Staff / roles / permissions
11. Coupons / promotions
12. Banners / CMS
13. Delivery zones / serviceability
14. Reviews moderation
15. Notifications / communication center
16. Reports / analytics
17. Audit logs
18. Settings

---

## 7) Dashboard: Full Working State

The dashboard is the landing page after login.

## Should show
- total orders today
- pending orders
- revenue today
- failed payments today
- low stock products count
- products pending review
- refunds pending
- support tickets pending
- active coupons
- new users today
- service issues / alerts if available

## Must include
- quick filters: today / 7 days / 30 days
- cards with click-through into modules
- charts:
  - sales trend
  - order status breakdown
  - top-selling categories
  - low-stock trend
- activity feed:
  - latest product approvals
  - latest staff actions
  - recent refunds
  - recent critical logs

## Good dashboard widgets
- “Pending Product Approvals”
- “Orders Awaiting Fulfillment”
- “Low Stock Alert”
- “Recent Failed Payments”
- “Top 10 Fastest Selling Products”

---

## 8) Product Moderation / Review Queue

This module is critical if external users or staff can submit products.

## Purpose
Keep bad or incorrect products off the live website.

## Product states
Use:
- `draft`
- `pending_review`
- `changes_requested`
- `approved`
- `rejected`
- `archived`

## Review queue table columns
- product image
- product name
- submitted by
- category
- brand
- price
- stock
- submission date
- status
- flags / warnings

## Product review detail page should show
- all product images
- name
- slug
- short description
- full description
- brand
- category
- tags
- size / unit / weight
- price
- stock
- tax rate
- SEO title/description
- submission metadata
- moderation history
- review comments

## Reviewer actions
- approve
- reject
- request changes
- flag suspicious content
- edit before approve if policy allows

## Approval rules
Only approved products become public.

## Rejection rules
Reviewer must provide reason:
- invalid product info
- misleading images
- unsupported category
- brand issue
- duplicate listing
- prohibited item
- poor quality submission

---

## 9) Product Management Module

This is the main catalog control center.

## Product listing page should support
- search by name / SKU / slug / barcode
- filters by category
- filters by brand
- filters by status
- filters by stock
- filters by active/inactive
- filters by featured/non-featured
- pagination
- bulk actions

## Table columns
- image
- product name
- SKU
- category
- brand
- base price
- sale price
- stock
- status
- visibility
- updated at
- actions

## Product detail / edit screen
Must allow:
- upload images
- set thumbnail
- reorder images
- edit all metadata
- set price and sale price
- assign category and brand
- set tags
- set stock
- set low stock threshold
- activate/deactivate product
- archive product
- SEO fields
- shipping / delivery metadata if relevant

## Bulk actions
- activate
- deactivate
- archive
- assign category
- update prices by percentage
- export selected
- bulk stock update later

## Important rule
Prefer archive over hard delete.

---

## 10) Categories Management

## Should support
- create category
- edit category
- create subcategory
- reorder categories
- upload category image
- activate/deactivate category
- SEO fields
- homepage visibility toggle

## Category list columns
- image
- name
- slug
- parent category
- product count
- active status
- sort order

## Rules
- cannot delete category if products still depend on it unless reassigned
- use slug uniqueness
- maintain hierarchy carefully

---

## 11) Brand Management

## Features
- create brand
- edit brand
- activate/deactivate brand
- upload brand logo
- assign brand slug
- brand SEO later

## List columns
- logo
- brand name
- slug
- product count
- active status

---

## 12) Inventory Management

This module must be treated seriously.

## Main functions
- current stock view
- stock adjustment
- low-stock alert page
- inventory movement history
- stock import/export
- warehouse/store-level stock later
- stock reservation visibility

## Inventory table columns
- product
- SKU
- current stock
- reserved stock
- available stock
- low-stock threshold
- last updated
- updated by

## Stock adjustment screen
Must require:
- quantity change
- adjustment type
- reason
- optional notes

## Adjustment types
- manual increase
- manual decrease
- damaged
- returned to stock
- warehouse correction
- supplier restock
- order allocation release

## Important rule
Every stock change must create an inventory movement log.

---

## 13) Orders Management

This is one of the highest-use admin modules.

## Order list should support
- search by order number
- search by customer
- search by phone
- filters by payment status
- filters by order status
- filters by delivery type
- filters by date range
- filters by refund status
- pagination

## Table columns
- order number
- customer
- item count
- total
- payment method
- payment status
- order status
- placed at
- delivery slot
- actions

## Order detail page should show
- customer profile summary
- address snapshot
- item snapshots
- pricing breakdown
- coupon used
- payment record
- order timeline
- staff notes
- cancellation history
- refund history
- communication history

## Allowed actions
Depending on permission:
- confirm order
- mark packed
- assign fulfillment stage
- mark out for delivery
- mark delivered
- cancel order
- create refund record
- add internal note
- resend invoice
- resend notification

## Important rule
Order status transitions must be controlled, not free-form.

### Example valid transitions
- pending → confirmed
- confirmed → packed
- packed → out_for_delivery
- out_for_delivery → delivered
- pending/confirmed → cancelled
- delivered → refunded only through refund flow

---

## 14) Payments and Refunds

## Payments page
Should show:
- payment provider
- provider payment ID
- provider order ID
- amount
- status
- failure reason
- linked order
- webhook events
- timestamps

## Refund page
Should support:
- filter pending refunds
- initiate refund
- approve refund
- reject refund
- partial refund if allowed
- refund reason logging
- proof / note attachment later

## Refund rules
- only authorized staff can process
- refund actions must be logged
- payment provider state should be reconciled
- customer should be notified

---

## 15) Users / Customers Module

## Features
- search users
- view profile
- view order history
- view saved addresses
- view support interactions
- block/suspend user where policy allows
- reset verification states cautiously
- fraud-risk flag later

## Columns
- name
- email
- phone
- total orders
- total spend
- account status
- created at
- last login
- actions

## User profile detail page
Should show:
- personal info
- verification state
- address list
- order history
- refund history
- support notes
- abuse flags
- account status

## Important rule
Support staff should not see more personal data than needed.

---

## 16) Staff / Roles / Permissions Module

Only privileged admins should access this.

## Features
- create staff account
- invite staff by email
- assign role
- disable staff account
- reset staff session
- view staff activity
- update permissions
- force password reset
- enable MFA requirement if supported

## Staff table columns
- name
- email
- role
- account status
- last login
- MFA status
- created by
- actions

## Actions
- edit role
- disable
- reset sessions
- view audit trail
- require password reset

## Critical rules
- only super_admin can create privileged roles
- no one should assign permissions they do not themselves hold
- all staff role changes must be audited

---

## 17) Coupons / Promotions Module

## Should support
- create coupon
- edit coupon
- activate/deactivate coupon
- set usage limits
- set min order amount
- set max discount
- set validity window
- restrict to categories/products/users if needed
- see coupon usage report

## Coupon fields
- code
- description
- type (`fixed` / `percentage`)
- value
- min order amount
- max discount amount
- starts at
- ends at
- total usage limit
- per-user usage limit
- status

## Important rule
Coupon engine logic must be validated by backend.

---

## 18) Banners / Homepage CMS Module

## Features
- manage hero banners
- manage category banners
- manage featured collections
- manage homepage section order
- upload banner images
- assign CTA link
- schedule publish/unpublish

## Banner fields
- title
- subtitle
- image
- mobile image
- link target
- position
- status
- start date
- end date

## Important rule
Never let raw unsafe HTML be injected.

---

## 19) Delivery Zones / Serviceability Module

## v1 recommended
Pincode-based serviceability

## Features
- add serviceable pincodes
- remove pincodes
- set delivery fee
- set minimum order
- set estimated time
- set active/inactive zone
- bulk import pincodes

## Table columns
- pincode
- city
- fee
- minimum order
- ETA
- active status

## Later
- polygon map-based zones
- surge rules
- warehouse mapping

---

## 20) Reviews Moderation Module

## Features
- review queue
- approve/reject reviews
- hide offensive reviews
- flag suspicious spam
- view linked order and product

## Table columns
- user
- product
- rating
- comment preview
- date
- status
- flags

## Rules
- do not auto-render unsafe content
- store moderation reason on rejection/hide
- only verified purchases may review if policy requires

---

## 21) Notifications / Communication Module

## Use for
- order placed notifications
- shipped/out-for-delivery notifications
- password reset emails
- product approval/rejection notifications
- refund processed notifications
- campaign messages later

## Admin features
- notification templates
- preview messages
- view send logs
- resend failed notifications if allowed
- search communication history

---

## 22) Reports / Analytics Module

A production admin panel should include practical reporting, not just vanity charts.

## Reports should include
- sales by day/week/month
- orders by status
- top-selling products
- low-stock products
- abandoned checkout count if tracked
- coupon usage
- refund totals
- payment failure trends
- category performance
- brand performance
- customer repeat rate later

## Export options
- CSV
- Excel later
- date range filters

## Important rule
Use snapshots and backend-calculated data for financial reports.

---

## 23) Audit Logs Module

This is non-negotiable for production.

## Log these actions
- login success/failure for staff
- product create/edit/archive
- approval/rejection actions
- stock changes
- coupon changes
- banner changes
- order status changes
- refund actions
- user block/unblock
- role/permission changes
- sensitive settings updates

## Audit log columns
- actor
- role
- action
- entity type
- entity ID
- before value summary
- after value summary
- IP
- timestamp

## Rules
- logs must be immutable to normal staff
- highly privileged access only
- searchable by actor/entity/date/action

---

## 24) Settings Module

Keep this limited to privileged admins.

## Possible settings
- site name
- support email
- order cancellation rules
- refund policy settings
- minimum order value
- tax settings
- payment gateway toggles
- delivery fee defaults
- feature flags
- maintenance mode
- notification settings

## Important rule
Sensitive settings changes should require confirmation and be audited.

---

## 25) Admin Panel Navigation Structure

A clean sidebar might be:

```text
Dashboard

Catalog
- Product Review Queue
- Products
- Categories
- Brands
- Inventory

Orders
- Orders
- Payments
- Refunds

Users
- Customers
- Staff
- Roles & Permissions

Marketing
- Coupons
- Banners
- Collections

Operations
- Delivery Zones
- Notifications
- Reviews Moderation

Insights
- Reports
- Audit Logs

System
- Settings
```

---

## 26) Page-Level Functional Requirements

Every major list page should support:

- search
- filter
- sort
- pagination
- bulk select where useful
- export where useful
- row actions menu
- loading states
- empty states
- permission-aware buttons

Every detail page should support:
- summary header
- metadata
- timeline/history if relevant
- related entities
- notes
- action bar
- confirmation modals for dangerous actions

---

## 27) UI/UX Standards for Admin Panel

The admin panel is not customer-facing, but it still must be excellent.

## Requirements
- fast table rendering
- consistent layout
- sticky table headers on large lists
- responsive enough for laptop use
- clear action buttons
- keyboard-friendly where practical
- dark mode optional
- destructive buttons visually distinct
- success/error toasts
- unsaved changes warning on forms

## Good admin design patterns
- sidebar + top header
- global search
- quick filters
- saved filters later
- tabs inside detail pages
- row drawer or side panel for fast preview

---

## 28) Security Requirements for Admin Panel

This part is critical.

## Authentication
- separate admin login path
- secure cookie/session auth or secure token strategy
- short session lifetime
- forced re-auth for highly sensitive actions if needed
- MFA strongly recommended for admin roles

## Access control
- backend RBAC required
- deny by default
- route-level and action-level permission checks
- ownership rules where applicable

## Session security
- secure cookies
- HttpOnly
- SameSite intentional
- session revocation
- staff session listing optional
- force logout on password reset or account disable

## Abuse protection
- rate limiting on login
- brute-force protection
- suspicious login alerts later
- audit all sensitive changes
- optional IP allowlist for top admin roles

## Content safety
- validate uploads
- verify image MIME types
- sanitize any rich text
- block scripts and dangerous payloads

---

## 29) Backend Requirements for Admin Panel

The admin panel is only useful if backend supports it cleanly.

## Needed backend route groups
```text
/admin/dashboard
/admin/products
/admin/product-reviews
/admin/categories
/admin/brands
/admin/inventory
/admin/orders
/admin/payments
/admin/refunds
/admin/users
/admin/staff
/admin/roles
/admin/coupons
/admin/banners
/admin/zones
/admin/reports
/admin/audit-logs
/admin/settings
```

## Backend rules
- validate all payloads
- return paginated responses
- support filters and sorting
- return only allowed fields
- enforce permissions on every route
- log mutations
- use request IDs
- return consistent error format

---

## 30) Suggested API Actions by Module

## Product reviews
- `GET /admin/product-reviews`
- `GET /admin/product-reviews/:id`
- `PATCH /admin/product-reviews/:id/approve`
- `PATCH /admin/product-reviews/:id/reject`
- `PATCH /admin/product-reviews/:id/request-changes`

## Products
- `GET /admin/products`
- `POST /admin/products`
- `GET /admin/products/:id`
- `PATCH /admin/products/:id`
- `PATCH /admin/products/:id/archive`

## Inventory
- `GET /admin/inventory`
- `POST /admin/inventory/adjust`
- `GET /admin/inventory/movements`

## Orders
- `GET /admin/orders`
- `GET /admin/orders/:id`
- `PATCH /admin/orders/:id/status`
- `POST /admin/orders/:id/cancel`
- `POST /admin/orders/:id/note`

## Staff
- `GET /admin/staff`
- `POST /admin/staff/invite`
- `PATCH /admin/staff/:id/role`
- `PATCH /admin/staff/:id/disable`
- `POST /admin/staff/:id/reset-sessions`

---

## 31) Admin Panel Database Concepts

The admin panel itself uses the same main database, but you need extra staff-related models.

## Staff-related data
- staff accounts or user accounts with staff role
- roles
- permissions
- staff sessions
- audit logs
- moderation notes
- internal support notes

## Strong recommendation
Store internal notes separately from customer-visible notes.

---

## 32) Suggested Build Order for the Admin Panel

Build in this order:

### Phase 1
- admin login
- auth guard
- role middleware
- layout shell
- sidebar/navigation
- dashboard shell

### Phase 2
- product review queue
- products list
- product create/edit page
- categories
- brands

### Phase 3
- inventory module
- order list/detail
- order status actions
- refunds view

### Phase 4
- users/customers module
- staff module
- roles/permissions module
- audit logs

### Phase 5
- coupons
- banners
- delivery zones
- reports

### Phase 6
- settings
- deeper hardening
- exports
- QA and polish

---

## 33) Task Buckets for IDE AI Agent

## Bucket A: admin foundation
- create separate admin frontend app
- admin auth screen
- protected layout
- sidebar navigation
- top header
- permissions context
- reusable table component
- reusable filter bar
- reusable confirmation modal

## Bucket B: product moderation
- review queue list
- product review detail screen
- approve/reject/request changes actions
- moderation notes
- status badges

## Bucket C: catalog management
- products list
- create product form
- edit product form
- image uploader
- category management
- brand management

## Bucket D: inventory
- inventory list
- stock adjustment modal
- movement logs
- low-stock dashboard widget

## Bucket E: orders
- orders list
- order detail page
- status transitions
- internal notes
- refunds integration

## Bucket F: people and permissions
- customers list/detail
- staff list/detail
- role assignment UI
- permission matrix
- session reset controls

## Bucket G: growth and operations
- coupons
- banners
- zones
- reports
- notifications center

## Bucket H: security and compliance
- route guards
- action-level permission checks
- audit logging hooks
- secure forms
- rate limiting assumptions in backend integration
- error boundary
- session expiry handling

---

## 34) Practical Admin Panel Launch Scope

For first real launch, minimum serious admin panel should include:

- secure admin login
- dashboard
- product review queue
- products CRUD
- categories CRUD
- brands CRUD
- inventory management
- order management
- refunds overview
- customers view
- staff role management
- coupons
- banners
- delivery zones
- audit logs
- settings basics

That is enough to run operations for a real early-stage grocery business.

---

## 35) Common Mistakes to Avoid

- giving one admin role full uncontrolled power
- no audit logs
- allowing product submitter to publish directly
- no inventory movement history
- hard delete instead of archive
- weak staff auth
- no permission checks in backend
- no filters on large tables
- no order timeline
- no refund traceability
- no review/rejection notes
- showing too much PII to all staff
- no confirmation for destructive actions
- no session management for staff accounts

---

## 36) Final Working-State Definition

The admin panel is “fully working” when:

- staff can log in securely
- each role sees only what it should
- products can be reviewed, approved, edited, archived
- inventory can be monitored and adjusted with logs
- orders can be tracked and updated through valid states
- refunds can be reviewed and processed safely
- customers can be viewed and supported
- staff access can be managed by privileged roles
- coupons and banners can be controlled
- delivery zones can be configured
- reports can be viewed/exported
- all critical actions are audited
- backend strictly enforces permissions

---

## 37) One-Line Direction for the IDE AI Agent

Build a separate, secure, role-based admin frontend for the grocery platform with strict backend permission enforcement, catalog moderation, inventory controls, order operations, staff management, auditability, and operational dashboards sufficient to run a real production ecommerce business.

---

## 38) Best Next Files to Create After This

After this spec, the best next artifacts are:

1. admin panel route map
2. RBAC permission matrix
3. backend admin API contract
4. admin database schema additions
5. sprint-by-sprint build plan
6. UI wireframe structure for each admin page
