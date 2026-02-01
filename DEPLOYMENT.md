# DEPLOYMENT RULES & ARCHITECTURE

> **CRITICAL**: This project has a specific SPLIT architecture. Read this before deploying.

## 1. Project Split
This repository contains the **Public Website** code, but it writes data to the **Client Portal** backend.

| Component | Project ID | Purpose |
| :--- | :--- | :--- |
| **Hosting / Frontend** | **`rep-website-v7`** | The public URL and static assets. **ALWAYS DEPLOY HERE.** |
| **Backend / Data** | **`rep-client-portal-firebase`** | Firestore, Storage, Auth. **The code connects here.** |

## 2. Usage Rules

### deployment
**NEVER** run `firebase deploy` without flags. You might accidentally overwrite the backend project's hosting.

**ALWAYS** target the website project explicitly:
```bash
firebase deploy --project rep-website-v7 --only hosting
```

### configuration (`src/firebase-config.ts`)
The Firebase SDK in the code must point to the **Backend** project to write leads correctly.
- `projectId`: `rep-client-portal-firebase`
- `storageBucket`: `rep-client-portal-firebase.firebasestorage.app`
- `authDomain`: `rep-client-portal-firebase.firebaseapp.com`

## 3. Why?
We want leads from the public marketing site (`rep-website-v7`) to be injected directly into the portal's database (`rep-client-portal-firebase`) so they appear in the CRM immediately.
