# Firebase Setup (HomelessWilliams)

HomelessWilliams uses **Firebase Authentication (Google Sign-In)** and **Cloud Firestore** (project `homelesswilliams`, free Spark plan) to auto-sync your active floor plan and saved snapshots across laptop and phone.

## Project Details
- **Project ID**: `homelesswilliams`
- **Web App ID**: `1:645585088997:web:32b672c79372bbd1f87f0c`
- **Public Web Config**: `js/firebase-config.js`
- **Security Rules**: `firestore.rules` (strict per-user isolation at `users/{uid}/plans/{planId}`)

## One-Time Console Enablement
1. **Enable Cloud Firestore**:
   - Open https://console.firebase.google.com/project/homelesswilliams/firestore
   - Click **Create database** → **Standard edition** → location **`nam5 (United States)`** → **Start in production mode**.
2. **Enable Google Sign-In & Authorized Domain**:
   - Open https://console.firebase.google.com/project/homelesswilliams/authentication/providers
   - Click **Get started** → enable **Google** (support email: `seannershoang@gmail.com`) → **Save**.
   - Go to **Authentication → Settings → Authorized domains** → **Add domain** → `minhthywedding.com`.
3. **Deploy Security Rules**:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore --project homelesswilliams
   ```
