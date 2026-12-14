# Inkwell: a simple blog

React + Vite, Firebase (Authentication and Firestore), Tiptap editor.

## Features
- Sign in with Google, or create an account with email and password; password reset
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
2. **Authentication > Sign-in method**: enable **Email/Password** and **Google**.
3. **Firestore Database**: create a database (production mode).
4. **Firestore > Rules**: paste the contents of `firestore.rules` and publish.
5. Copy `.env.example` to `.env`, fill in the four values from your web app config,
   and restart `npm run dev`.

## 3. Deploy
    npm run build
    npx firebase-tools login
    npx firebase-tools deploy --project YOUR_PROJECT_ID

Build with `.env` filled in, or the live site will run in demo mode.

## Structure
    src/lib         Firebase and demo backends, helpers
    src/components  Navbar, PostCard, RichEditor, small UI pieces
    src/pages       Login, Home, Editor, Post, MyPosts
    firestore.rules Who can read and write posts

## Ideas for later
Image upload, public reading without login, pagination, comments, tags,
a warning before leaving the editor through in-app links, code splitting.
