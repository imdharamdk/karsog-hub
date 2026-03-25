# Karsog Hub

Full-stack tourism + culture + ecommerce app for Karsog Valley, Himachal Pradesh.

**Stack**
- Next.js App Router + Tailwind CSS
- Vercel API routes (`/app/api`)
- MongoDB Atlas
- Firebase Auth

**Folder Structure**
```
frontend/
  app/
    api/
    admin/
    cart/
    culture/
    login/
    places/
    shop/
    temples/
    villages/
  components/
  lib/
  models/
backend/ (legacy, not used for Vercel deployment)
```

**Collections (MongoDB)**
- `users`: `uid`, `name`, `email`, `role`, `photoURL`, `createdAt`, `updatedAt`, `lastLoginAt`
- `places`: `name`, `description`, `history`, `bestTimeToVisit`, `travelTips`, `location`, `images`, `createdAt`
- `villages`: `name`, `description`, `mainCrops`, `lifestyle`, `nearbyAttractions`, `createdAt`
- `temples`: `name`, `history`, `mythology`, `festivals`, `importance`, `createdAt`
- `products`: `name`, `description`, `price`, `stock`, `image`, `createdAt`
- `orders`: `customerName`, `phone`, `address`, `notes`, `items`, `total`, `userId`, `status`, `paymentMode`, `createdAt`

Sample Karsog data lives in `frontend/lib/sampleData.ts` and can be seeded to MongoDB.

**API Routes (CRUD)**
- `GET/POST /api/places`, `GET/PUT/DELETE /api/places/[id]`
- `GET/POST /api/villages`, `GET/PUT/DELETE /api/villages/[id]`
- `GET/POST /api/temples`, `GET/PUT/DELETE /api/temples/[id]`
- `GET/POST /api/products`, `GET/PUT/DELETE /api/products/[id]`
- `GET/POST /api/orders`, `GET/PUT/DELETE /api/orders/[id]`
- `GET/POST /api/users`, `GET/PUT/DELETE /api/users/[id]`
- `POST /api/users/ensure` (auto-upsert on login)

**Frontend Pages**
- `/` Home with featured content
- `/places`, `/villages`, `/temples`, `/culture`
- `/shop` + `/cart` (COD)
- `/login` (Firebase Auth)
- `/admin` (CRUD for places, villages, temples, products)

## Local Setup

1. Install dependencies
```
cd frontend
npm install
```

2. Create `frontend/.env.local`
```
MONGODB_URI=your_mongodb_atlas_uri
ADMIN_EMAILS=admin1@example.com,admin2@example.com
NEXT_PUBLIC_ADMIN_EMAILS=admin1@example.com,admin2@example.com

NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...

FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account", ...}
```

3. Seed data
```
npm run seed
```

4. Start dev server
```
npm run dev
```

## Deployment (Vercel)

1. Push repo to GitHub.
2. Import project into Vercel.
3. Set env vars in Vercel to match `frontend/.env.local`.
4. Build command: `npm run build` (root: `frontend`)
5. Output: `.next`
6. Deploy.
