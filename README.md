# ZaroClassic

The customer storefront uses React, TypeScript, Vite, Tailwind CSS v4, React
Router, and Lucide React. The API is an ES-module Express server organized into
configuration, routes, controllers, models, and middleware.

## Routes

Customer routes: `/`, `/shop`, `/category/:slug`, `/product/:slug`,
`/collections`, `/about`, `/contact`, `/cart`, `/checkout`, `/login`,
`/register`, `/account`, and `/account/orders`. The design-system preview is at
`/design-system`. The separate protected admin workspace is at `/admin` with
sign-in at `/admin/login`; it does not use customer navigation. Unknown paths
render a not-found page.

## Local development

```sh
npm install
npm run dev
```

Install dependencies and copy `.env.example` to `.env` for the API and Vite.
Vite also accepts a `.env.local` file if you prefer to keep frontend settings
separate. Start the frontend and API in separate terminals:

```sh
npm install
npm run dev
npm run dev:server
```

For production, start the API with `npm run start:server`. The server reads `NODE_ENV`, `PORT`, the comma-separated browser-origin
allowlist `CORS_ORIGINS`, and `MONGODB_URI`. Set `MONGODB_URI` to your MongoDB
Atlas connection string in `.env`; replace the placeholders in `.env.example`
locally and never commit real credentials. In Atlas, create a database user,
allow the development machine's IP in Network Access, and select **Connect →
Drivers** to copy the Node.js connection string. The API waits for MongoDB
before listening and closes the database connection during graceful shutdown.

`VITE_API_URL` configures the frontend API URL (`VITE_API_BASE_URL` remains
supported as a legacy alias). Vite
variables prefixed with `VITE_` are exposed to browser code; do not put secrets
in them. `.env.example` contains placeholders only.

The health endpoint is `GET http://localhost:5000/api/v1/health`. It returns
the API status, current timestamp, and process uptime. Development mode logs
requests; errors are returned through centralized middleware.

## Storefront catalog

The storefront loads products and categories from the public `/api/products`
and `/api/categories` endpoints. The home page, shop, collection, category,
product-detail, and cart views use the active database records, including their
prices, discounts, images, descriptions, variants, and stock. Product and
category changes made in the admin workspace refresh the storefront catalog.

## Vercel and Render deployment

The Vercel project serves the Vite build and proxies `/api/*` requests to the
Render API. Set the Vercel build environment variable `VITE_API_URL` to
`/api/v1` for Production (and Preview if used), then redeploy. Do not set it to
the Render hostname: the same-origin proxy keeps session cookies available in
browsers that block third-party cookies. `vercel.json` contains the API proxy
and client-side route fallback.

`render.yaml` describes the Express web service and its health check. Set
`MONGODB_URI` in Render's environment settings; optionally configure the
Cloudinary variables there for admin product-image uploads. Render supplies
`PORT`. The API uses `FRONTEND_URL` and `CORS_ORIGINS` set to
`https://zaro-classic.vercel.app` by the blueprint. After deploy, verify
`https://zaroclassic.onrender.com/api/v1/health` returns a healthy response.
Vite environment variables are embedded at build time, so redeploy Vercel
after changing `VITE_API_URL`.

## Product API

Public endpoints are `GET /api/products`, `GET /api/products/:slug`, and
`GET /api/categories`. Product listing accepts `q`, `category` (category ID or
slug), `minPrice`, `maxPrice`, `featured`, `color`, `size`, `inStock`, `sort`
(`newest`, `oldest`, `price_asc`, `price_desc`, `name_asc`), `page`, and
`limit` (maximum 100). Responses use `{ success, data, meta }` for lists.

Admin product listing is `GET /api/admin/products` (supports `q`, `status`,
`page`, and `limit`) and requires an admin session. Product mutations are
under `/api/admin/products`: `POST /`, `PUT /:id`,
`DELETE /:id`, and `PATCH /:id/status`. These routes require an admin session
cookie; mutations require a CSRF header. Owner/admin roles can delete or change
status; editor roles can create and edit products. DELETE archives a product by setting
`isActive` to false so existing order/cart references are retained.

### Product image storage

Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` in the server `.env`; credentials stay server-side.
Upload images with `POST /api/admin/products/images` as multipart field
`images` (up to 8 JPEG, PNG, or WebP files, 5 MB each). The endpoint returns
Cloudinary `url` and `publicId` values. Include the URLs in the product's
`images` array and matching `{ "url", "publicId" }` entries in `imageAssets`
when creating or updating a product. Delete an associated image using
`DELETE /api/admin/products/:id/images` with JSON `{ "publicId": "..." }`.
Deletion is limited to that product's image assets and cannot remove its last
image. Files are held in memory only during upload; MongoDB stores URL and
public-ID metadata, not image binaries.

## Authentication

Customer authentication endpoints: `POST /api/auth/register`, `POST
/api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/password/forgot`,
`POST /api/auth/password/reset`, and `GET /api/auth/me`. Protected customer
profile endpoints are `GET /api/customer/profile` and
`PATCH /api/customer/profile`. Admin login/logout/session endpoints are
`POST /api/admin/auth/login`, `POST /api/admin/auth/logout`, and
`GET /api/admin/auth/me`.

Sessions are random opaque tokens stored only as SHA-256 hashes in MongoDB and
sent in separate customer/admin HttpOnly cookies. Mutating authenticated
requests require the matching readable CSRF cookie in the `X-CSRF-Token`
header. Cookies are Secure in production and SameSite=Lax. CORS credentials
are enabled only for the configured `CORS_ORIGINS`. Passwords require at least
12 characters, are bcrypt-hashed, and are never included in API responses.
Password reset tokens are random, hashed at rest, single-use, and expire after
30 minutes; reset email delivery requires the SMTP settings and
`FRONTEND_URL` in `.env`. Reset requests use a generic response to avoid
revealing whether an email has an account.

Customer registration does not create administrators. Provision admins
privately by setting temporary `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL`,
`INITIAL_ADMIN_PASSWORD`, and `INITIAL_ADMIN_ROLE` values in `.env`, then
running `npm run create:admin`. Remove those temporary values after
provisioning. Admin login uses the separate admin collection and session
cookie; there is no public admin registration endpoint.

### Admin workspace

The admin UI uses `/admin/login` and protects all `/admin/*` workspace routes
with `GET /api/admin/auth/me`. The sidebar and restricted pages follow admin
roles: owner/admin can manage order status, product status, delivery settings,
customers, coupons, and review moderation; editors can view orders and manage
product details, but cannot open owner/admin-only areas. The API independently
enforces authorization and CSRF on writes.

Workspace data endpoints include `GET /api/admin/categories`,
`GET /api/admin/customers`, `GET /api/admin/coupons`,
`GET /api/admin/reviews`, and `GET /api/admin/banners`. These lists accept
`q`, `page`, and `limit` where relevant. Review moderation is available through
`PATCH /api/admin/reviews/:reviewId/status`. Category, coupon, and banner
creation and editing use `POST /api/admin/categories` and
`PUT /api/admin/categories/:categoryId`; category activation uses
`PATCH /api/admin/categories/:categoryId/status`. Category writes are
authenticated and CSRF-protected; categories with active products cannot be
deactivated. Coupon and banner screens are read-only until their write APIs are
implemented. Dashboard analytics are explicitly calculated from the latest
100 orders returned by the existing orders API.

Inventory variant adjustments use
`PATCH /api/admin/inventory/:productId/variants/:sku` with a signed integer
`change` and required `reason`. Each stock update and its audit record commit in
one MongoDB transaction. Read the variant's history from
`GET /api/admin/inventory/adjustments?productId=...&sku=...`. Only owner/admin
roles may adjust stock; every authenticated admin may view adjustment history.
As with order checkout/cancellation, inventory transactions require an Atlas
replica set.

The admin product form uses the authenticated product create/update/archive
endpoints and `POST /api/admin/products/images` for multiple Cloudinary
uploads. Newly uploaded but unassociated images can be cleaned up with
`DELETE /api/admin/products/images`; a stored product image can only be deleted
through its product-specific image endpoint.

## Checkout

`POST /api/checkout/quote` returns server-calculated current product prices,
availability, and shipping totals. `POST /api/orders` accepts delivery
details, COD, cart variant identifiers, and a client-generated idempotency
key. Product prices and stock are loaded from MongoDB; client totals are not
accepted. Stock decrements and order creation run in one MongoDB transaction.
This transaction requires a replica set, as provided by MongoDB Atlas.
Guest orders are supported; a valid customer session associates the order with
that account. Repeated submissions with the same key and order details return
the original order without decrementing stock again.

Configure delivery zones through `GET /api/admin/settings/shipping` and
`PUT /api/admin/settings/shipping`. The update body contains `shippingZones`;
include the `inside_dhaka` zone with `dhaka` in its `cities`, plus one active
`outside_dhaka` fallback zone. Each zone has a non-negative `deliveryFee`,
`estimatedMinDays`, `estimatedMaxDays`, city list, and active/fallback flags.
Admin **Settings → Delivery zones** supports adding/removing custom zones and
editing their fees, delivery estimates, and assigned cities. Set a fee for
every zone; checkout resolves exact city matches before using the Outside Dhaka
fallback.
Only owner/admin sessions may change delivery rates; write requests require
the CSRF header. Exact city matches take precedence over the fallback zone,
so admins can also add city-specific zones. Rates are unconfigured by default,
and checkout fails closed until an admin sets them.

Each order snapshots its shipping zone and fee, gets a unique tracking number,
estimated delivery window, and initial status-history entry. Public lookup is
`POST /api/tracking` with the tracking number and checkout phone number. It
returns shipment status/history and delivery estimates without exposing
customer details. The storefront tracking page is `/track-order`; order
confirmation links to it.

The checkout UI requires catalog products and variants to exist in MongoDB
with slugs, color names, sizes, prices, and stock matching the cart. The
confirmation view is shown immediately after a successful order submission.

## Order management

Authenticated customers can create orders through `POST /api/orders` (also
available to guests), list their own orders with `GET /api/customer/orders`,
view one with `GET /api/customer/orders/:orderNumber`, and request cancellation
with `POST /api/customer/orders/:orderNumber/cancel`. Cancellation is allowed
only while an order is pending or confirmed. It restores reserved variant
stock and updates order status in the same MongoDB transaction.

Admin order endpoints are `GET /api/admin/orders` (supports `q`, `status`,
`page`, and `limit`), `GET /api/admin/orders/:orderId`,
`PATCH /api/admin/orders/:orderId/status`, and
`GET /api/admin/orders/:orderId/invoice`. Every endpoint requires a valid
admin session; writes also require the CSRF header. All admin roles can view
orders and invoices; only admin/owner roles can update order status. Allowed
transitions are pending → confirmed/cancelled, confirmed →
processing/cancelled, processing → shipped, shipped →
out_for_delivery/delivered, and out_for_delivery → delivered.
Cancelling through admin status updates also restores stock transactionally.
The invoice endpoint returns a private, printable HTML invoice that can be
saved as PDF from the browser.

## Checks

```sh
npm run lint
npm run build
npm run preview
```

## Source structure

- `src/components/layout` contains customer/admin layouts, responsive navigation,
  footer, and page container.
- `src/components/home` contains reusable editorial homepage sections, `CategoryCard`,
  `CategoryGrid`, and product cards.
- `src/components/ui` contains reusable buttons, inputs, badges, containers, and
  typography primitives, plus an accessible loading indicator.
- `src/pages` contains storefront and admin screens, including the protected
  admin overview and management workspaces.
- `src/data/homepage.ts` contains the homepage category and product content.
- `src/lib` and `src/vite-env.d.ts` contain environment configuration and Vite
  client environment types.
- `src/index.css` defines Tailwind, the brand tokens, and global styles.
- `server` contains the Express app, server entry point, health MVC modules,
  environment and MongoDB connection configuration, and request/error
  middleware. `server/models` contains the Mongoose schemas and model exports
  for users, admins, catalog, orders, carts, coupons, reviews, banners, and
  store settings; `server/controllers` and `server/routes` provide health,
  product, category, customer authentication/profile, and admin workspace
  endpoints.
