# E-commerce Admin Dashboard

A minimalist admin dashboard for e-commerce systems built with Next.js, TypeScript, Tailwind CSS, TanStack Query, and more.

## Features

- **Authentication**: JWT-based authentication with auto refresh
- **Dashboard**: Key metrics display (revenue today, orders today, low stock products)
- **Products Management**: CRUD operations, publish/unpublish, preview in storefront
- **Orders Management**: View and update order status
- **User Management**: View users with role-based access control
- **Settings**: Update shop name, logo, and timezone
- **Responsive Design**: Works on mobile and desktop
- **Dark Mode**: Toggle between light and dark themes

## Tech Stack

- **Frontend**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **HTTP Client**: Axios
- **Form Handling**: React Hook Form
- **Mock API**: MSW (Mock Service Worker)

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
cd ecommerappadmin
npm install
```

3. Create a `.env.local` file in the root directory with the following variables:

```
NEXT_PUBLIC_API_BASE=http://localhost:8080
NEXT_PUBLIC_STORE_URL=http://localhost:3000
```

### Running the App

#### Development Mode with Mock API

```bash
# Make sure MSW is initialized first
npx msw init public --save

# Then start the development server
npm run mock
```

This will start the development server with MSW to mock API responses.

#### Development Mode with Real API

```bash
npm run dev
```

Make sure your Spring Boot API is running at the URL specified in `NEXT_PUBLIC_API_BASE`.

### Build for Production

```bash
npm run build
npm start
```

## Mock Credentials

When running with mock API, you can use the following credentials:

- **Admin User**:
  - Email: admin@example.com
  - Password: password

- **Staff User**:
  - Email: staff@example.com
  - Password: password

## API Contract

The dashboard expects the following API endpoints:

- **Authentication**:
  - `POST /api/auth/login` → `{accessToken, refreshToken, user}`
  - `POST /api/auth/refresh` → `{accessToken}`

- **Dashboard**:
  - `GET /api/admin/stats/overview?from=&to=` → `{revenueToday, ordersToday, lowStockCount}`

- **Products**:
  - `GET /api/admin/products?query=&page=&size=`
  - `POST /api/admin/products`
  - `GET/PUT/DELETE /api/admin/products/{id}`
  - `POST /api/admin/products/{id}/publish {published:boolean}`

- **File Upload**:
  - `POST /api/admin/uploads` (multipart) → `{url}`

- **Orders**:
  - `GET /api/admin/orders?status=&page=&size=`
  - `GET /api/admin/orders/{id}`
  - `POST /api/admin/orders/{id}/transition {toStatus}`

- **Users**:
  - `GET /api/admin/users`

- **Settings**:
  - `GET/PUT /api/admin/settings`

## Role-Based Access Control

- **Admin**: Full access to all features
- **Staff**: Cannot delete products or access user management and settings
