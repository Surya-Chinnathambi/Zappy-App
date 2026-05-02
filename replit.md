# Zappy — Quick Commerce App

## Overview

Full-stack quick-commerce app (Blinkit-style) built as a pnpm monorepo. Includes an Expo Android app, Express API server, and React admin panel.

## Architecture

```
artifacts/
  zappy/         — Expo React Native mobile app (Android/iOS/Web)
  api-server/    — Express 5 REST API with JWT auth
  admin/         — React + Vite admin panel (green/yellow branding)
lib/
  db/            — Drizzle ORM schema + PostgreSQL connection
```

## Stack

- **Monorepo**: pnpm workspaces
- **Mobile**: Expo (React Native), expo-router, AsyncStorage
- **API**: Express 5, JWT (jsonwebtoken), bcryptjs, Zod v4
- **Admin**: React + Vite + TailwindCSS v4, wouter routing, TanStack Query
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`)
- **Build**: esbuild

## Database Schema (lib/db)

4 tables:
- `users` — id, name, phone, email, address, passwordHash, role (customer/admin/superadmin)
- `categories` — id, slug, name, imageUrl, color, active, sortOrder
- `products` — id, name, description, price, mrp, unit, categoryId, imageUrl, inStock, tag, active
- `orders` — id, userId, items (JSONB), subtotal, deliveryFee, total, status, address, estimatedTime

## API Routes (artifacts/api-server → /api)

### Auth
- `POST /api/auth/register` — register new user
- `POST /api/auth/login` — login, returns JWT
- `GET /api/auth/me` — get current user (requireAuth)

### Products/Categories
- `GET /api/products` — list all active products (public)
- `POST/PUT/DELETE /api/products/:id` — CRUD (requireAdmin)
- `GET /api/categories` — list active categories (public)
- `POST/PUT/DELETE /api/categories/:id` — CRUD (requireAdmin)

### Orders
- `POST /api/orders` — place order (requireAuth)
- `GET /api/orders/mine` — my orders (requireAuth)
- `GET /api/orders` — all orders (requireAdmin)
- `PATCH /api/orders/:id` — cancel order (requireAuth, status=cancelled)
- `PUT /api/orders/:id/status` — update status (requireAdmin)

### Admin
- `GET /api/admin/stats` — dashboard stats (requireAdmin)
- `GET /api/admin/users` — list users (requireAdmin)
- `PUT /api/admin/users/:id/role` — change role (requireSuperAdmin)
- `POST /api/admin/users` — create admin user (requireSuperAdmin)

## Seeded Data

- **Superadmin**: phone `9999999999`, password `Admin@123`
- **6 categories**: Fruits & Veggies, Dairy & Breakfast, Snacks & Drinks, Personal Care, Cleaning Essentials, Fresh Vegetables
- **15 products** across all categories

## Mobile App (artifacts/zappy)

Key contexts:
- `AuthContext` — real JWT auth (login/register/logout via API)
- `DataContext` — fetches products & categories from API on load
- `CartContext` — cart with AsyncStorage persistence, places orders via API; includes `cancelOrder()`
- `WishlistContext` — wishlist with AsyncStorage persistence
- `RecentlyViewedContext` — tracks last 8 viewed products, persisted in AsyncStorage
- `LanguageContext` — i18n (English/Hindi)

App screens: Home, Search, Cart, Orders, Profile, Product Detail, Order Detail, Category, Wishlist, Notifications, Offers, Help/FAQ, Contact Us, Terms, Privacy Policy, Privacy & Security

### Features implemented (Blinkit/Flipkart parity)
- **Out of Stock**: ProductCard shows "Out of Stock" overlay + "Notify" button instead of ADD when `!product.inStock`
- **Edit Profile**: pencil icon in user card opens modal to edit name & email, calls `updateUser()`
- **Cancel Order**: Cancel button in Order Detail for processing/confirmed orders (with confirmation alert + API call)
- **Rate Delivered Order**: Star rating + optional comment card shown for delivered orders in Order Detail
- **Recently Viewed**: Tracks products viewed in product detail; shows scrollable row on home screen
- **Cart MRP Savings**: Bill Details shows "Savings on MRP: −₹X" row in green when applicable
- **Category Sort**: Sort chips (Default, Price ↑, Price ↓, Discount) + "In Stock" filter in Category screen header
- **Search Budget Filter**: Price range chips (All, Under ₹50, ₹50–₹200, Above ₹200) in Search header

API base URL: `/api` (web) or `https://$REPLIT_DEV_DOMAIN/api` (native)

## Admin Panel (artifacts/admin → /admin)

Pages: Dashboard, Orders, Products, Categories, Users
- Login at `/admin` — admin/superadmin only
- Role-based: superadmin can manage roles & create admin users
- Primary color: `#0C831F` (green), secondary: yellow

## Key Commands

- `pnpm run typecheck` — full typecheck
- `pnpm --filter @workspace/db run push` — push DB schema
- `pnpm --filter @workspace/api-server run dev` — run API server
