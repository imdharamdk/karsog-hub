# Deploy (Vercel)

This repo has a Next.js app inside `frontend/`.

## 1) Push To GitHub

Vercel deploy needs a Git repo (recommended).

```bash
cd /home/sunny/Desktop/karsog-hub
git init
git add -A
git commit -m "Initial deploy"
# create a GitHub repo, then:
git remote add origin <YOUR_GITHUB_REPO_URL>
git push -u origin main
```

## 2) Create Vercel Project

1. Go to Vercel Dashboard
2. Import the GitHub repo
3. **Root Directory**: set to `frontend`
4. Framework should auto-detect as Next.js

## 3) Environment Variables (Vercel)

Set these in Vercel Project Settings -> Environment Variables.

### Required

- `MONGODB_URI`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT_JSON`
- `ADMIN_EMAILS`
- `NEXT_PUBLIC_ADMIN_EMAILS`

### Optional (image uploads)

- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`

Notes:
- `FIREBASE_SERVICE_ACCOUNT_JSON` must be a **single-line JSON string**.
  If the private key contains newlines, keep them as `\n` inside the JSON string.
- `ADMIN_EMAILS` and `NEXT_PUBLIC_ADMIN_EMAILS` are comma-separated.

## 4) Deploy

Click Deploy.

After deploy:
- Login with Google
- Visit `/admin`
- Use Admin panel to edit/delete items (no code change needed)

## Troubleshooting

- If you see auth errors in production, verify Firebase Auth allowed domains:
  Firebase Console -> Authentication -> Settings -> Authorized domains -> add your Vercel domain.
