# Inkwell: a simple blog

React + Vite, Firebase (Authentication and Firestore), Tiptap editor.

## Features
- Sign in with Google, or create an account with email and password; password reset
- Sign-up asks for name, email, country, state, phone, password and how you heard about us
- Email accounts must be verified by a link before use (Firebase only, not demo mode)
- Users in the US, Canada and Australia must also verify their phone with a 6-digit SMS code
- Write with headings, lists, quotes, code blocks, links, images and dividers
- Save drafts, publish, edit, unpublish, delete
- Home feed with search, reading time, mobile layout

## 1. Run it now (demo mode)
Needs Node 20.19+ or 22.12+.

    npm install
    npm run dev

Open http://localhost:5173. Without keys, data stays in your browser. Google sign-in
and password reset are off. Demo mode is for trying the app, not for real users.

## 2. Connect Firebase (real logins, shared posts)
1. Create a project at https://console.firebase.google.com and add a **Web app**.
2. **Authentication > Sign-in method**: enable **Email/Password** and **Google**. For the SMS code,
   also enable **Phone** (US/CA/AU numbers need billing on the Blaze plan beyond the free test numbers).
3. **Firestore Database**: create a database (production mode).
4. **Firestore > Rules**: paste the contents of `firestore.rules` and publish.
5. Copy `.env.example` to `.env`, fill in the four values from your web app config,
   and restart `npm run dev`.

## 3. Deploy to Vercel
1. Push this folder to a GitHub repository, then import it at https://vercel.com/new.
   If the app is in a subfolder of the repo, set **Root Directory** to that folder.
2. Before the first deploy, add the four `VITE_FIREBASE_*` values from `.env.example`
   under **Environment Variables**. Without them the live site runs in demo mode.
   Changing them later needs a redeploy.
3. Deploy. Then add your Vercel domain in Firebase under
   **Authentication > Settings > Authorized domains**, or Google sign-in will fail.

No GitHub? Run `npx vercel` in this folder, add the variables, then `npx vercel --prod`.

Vercel hosts only the site. Publish `firestore.rules` in Firebase separately (step 2.4).

### Or deploy to Firebase Hosting
    npm run build
    npx firebase-tools login
    npx firebase-tools deploy --project YOUR_PROJECT_ID

Build with `.env` filled in, or the live site will run in demo mode.

## Structure
    src/lib         Firebase and demo backends, countries list, helpers
    src/components  Navbar, PostCard, RichEditor, small UI pieces
    src/pages       Login (sign in / sign up), VerifyEmail, VerifyPhone, Home, Editor, Post, MyPosts
    firestore.rules Who can read and write posts and user profiles

## Ideas for later
Image upload, public reading without login, pagination, comments, tags,
a warning before leaving the editor through in-app links, code splitting.
