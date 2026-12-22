---
title: Firebase for Web
sidebar_label: Firebase
description: "Firebase web cheatsheet for the modular SDK: Auth, Firestore, Storage, security rules, the CLI, Hosting, the emulators, pricing and common gotchas."
tags: [firebase, firestore, auth, backend, cheatsheet]
---

Firebase is Google's backend-as-a-service: auth, databases, file storage and hosting without running your own server. This page covers the **modular SDK** (v9 and later), where you import only the functions you use.

:::tip Related
Firebase pairs well with a React front end. See [React](./react.md) for components and hooks.
:::

## What Each Product Does

| Product | What it does | Use it for |
| --- | --- | --- |
| Authentication | Sign-in with email, Google, GitHub, phone and more | Users and login |
| Cloud Firestore | Document database with queries and live updates | Most app data (the default choice) |
| Realtime Database | One big JSON tree with very low latency sync | Presence, chat cursors, simple live data |
| Cloud Storage | File storage for uploads | Images, videos, documents |
| Hosting | Fast CDN for static sites and SPAs | Deploying your built front end |
| Cloud Functions | Server code that runs on events or HTTP requests | Secrets, webhooks, scheduled jobs |
| App Hosting | Managed hosting for server-rendered apps (Next.js, Angular) | Full-stack frameworks, builds from GitHub |
| Emulator Suite | Local copies of the services | Safe testing without touching production |

## Project Setup

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Add a **Web app** (the `</>` icon) and copy the config object.
3. Install the SDK.

```bash
npm install firebase
```

### Initialize the App

```ts
// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
```

- Initialize **once** and export the services. Calling `initializeApp` twice with a different config throws.
- Env prefixes depend on the tool: `VITE_` for Vite, `NEXT_PUBLIC_` for Next.js.

## Authentication

Turn on each sign-in method in the console under **Authentication > Sign-in method**.

### Email and Password

```ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";

await createUserWithEmailAndPassword(auth, email, password);
await signInWithEmailAndPassword(auth, email, password);
await signOut(auth);
```

### Google Sign-In

```ts
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";

const result = await signInWithPopup(auth, new GoogleAuthProvider());
console.log(result.user.displayName, result.user.uid);
```

- On mobile browsers, `signInWithRedirect` can work better than a popup.
- Add your deployed domain under **Authentication > Settings > Authorized domains**.

### Track the Signed-In User

```tsx
import { onAuthStateChanged, type User } from "firebase/auth";

useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, (user: User | null) => {
    setUser(user);
    setLoading(false);
  });
  return unsubscribe;
}, []);
```

- `auth.currentUser` is `null` on first load. Wait for `onAuthStateChanged` before deciding someone is logged out.

## Firestore

Data lives in **collections** of **documents** (JSON-like objects). Documents can hold subcollections.

### Create, Read, Update, Delete

```ts
import {
  collection, doc, addDoc, setDoc, getDoc, getDocs,
  updateDoc, deleteDoc, serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebase";

// The user must be signed in, or uid is undefined and Firestore rejects the write
// Create with an auto id
const ref = await addDoc(collection(db, "todos"), {
  title: "Learn Firebase",
  done: false,
  uid: auth.currentUser?.uid,
  createdAt: serverTimestamp(),
});

// Create or overwrite with a chosen id
await setDoc(doc(db, "users", uid), { name: "Sam" }, { merge: true });

// Read one
const snap = await getDoc(doc(db, "todos", ref.id));
if (snap.exists()) console.log(snap.data());

// Read many
const all = await getDocs(collection(db, "todos"));
all.forEach((d) => console.log(d.id, d.data()));

// Update some fields, then delete
await updateDoc(doc(db, "todos", ref.id), { done: true });
await deleteDoc(doc(db, "todos", ref.id));
```

### Queries

```ts
import { query, where, orderBy, limit, getDocs } from "firebase/firestore";

const q = query(
  collection(db, "todos"),
  where("uid", "==", user.uid),
  where("done", "==", false),
  orderBy("createdAt", "desc"),
  limit(20)
);
const snapshot = await getDocs(q);
const todos = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
```

- Combining `where` on one field with `orderBy` on another needs a **composite index**. The error message includes a link that creates it.
- Firestore has no full-text search or joins. Shape your data around how you read it.

### Live Updates with onSnapshot

```tsx
import { onSnapshot } from "firebase/firestore";

useEffect(() => {
  const unsubscribe = onSnapshot(q, (snapshot) => {
    setTodos(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
  return unsubscribe; // stop listening on unmount
}, []);
```

- `onSnapshot` fires once with current data, then again on every change.
- Always call the returned unsubscribe function, or listeners leak and you pay for extra reads.

## Security Rules

Rules run on Google's servers and decide who can read and write. They are your real protection.

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Each user can only touch their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Todos: owner only, and the title must be a short string
    match /todos/{todoId} {
      allow read, delete: if request.auth != null
                          && resource.data.uid == request.auth.uid;
      allow create: if request.auth != null
                    && request.resource.data.uid == request.auth.uid
                    && request.resource.data.title is string
                    && request.resource.data.title.size() < 200;
      allow update: if request.auth != null
                    && resource.data.uid == request.auth.uid
                    && request.resource.data.uid == resource.data.uid
                    && request.resource.data.title is string
                    && request.resource.data.title.size() < 200;
    }
  }
}
```

- Rules are **deny by default**. Nothing is allowed unless a rule says so.
- `request.auth` is the signed-in user, `resource.data` is the stored document, `request.resource.data` is the incoming one.
- Never ship "test mode" rules (`allow read, write: if true`). They expose your whole database.
- Rules are not filters: a query must itself match what the rules allow, or the whole query fails.
- Test rules in the Emulator Suite or the console Rules Playground.

## Storage

```ts
import { ref, uploadBytes, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

async function uploadAvatar(file: File, uid: string) {
  const fileRef = ref(storage, `avatars/${uid}/${file.name}`);
  await uploadBytes(fileRef, file);
  return getDownloadURL(fileRef);
}
```

- Use `uploadBytesResumable` when you need a progress bar.
- Storage has its own rules file (`storage.rules`). Example: allow users to write only under their own folder.

```text
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{userId}/{file} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024;
    }
  }
}
```

## Firebase CLI

```bash
npm install -g firebase-tools
firebase login                    # sign in with Google
firebase init                     # pick Hosting, Firestore, Functions, Emulators
firebase emulators:start          # run everything locally
firebase deploy                   # deploy everything configured
firebase deploy --only hosting    # deploy one product
firebase deploy --only firestore:rules
firebase hosting:channel:deploy preview   # temporary preview URL
```

| File | Purpose |
| --- | --- |
| `firebase.json` | Which products and folders to deploy |
| `.firebaserc` | Links the folder to your project id |
| `firestore.rules` | Firestore security rules |
| `storage.rules` | Storage security rules |
| `firestore.indexes.json` | Composite indexes |

- For a Vite or CRA app, set the Hosting public folder to `dist` or `build` and answer **yes** to "single-page app".
- Run `npm run build` before `firebase deploy --only hosting`.

### Emulator Suite

```ts
import { connectAuthEmulator } from "firebase/auth";
import { connectFirestoreEmulator } from "firebase/firestore";

if (import.meta.env.DEV) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
```

- The Emulator UI runs at `http://localhost:4000`.
- Emulator data is wiped on exit unless you use `--export-on-exit`.

## Config and Secrets

- The **web config is not secret**. The `apiKey` only identifies your project and ships in every browser bundle.
- What protects your data is **security rules** plus Auth, not hiding the config.
- You can still restrict the API key to your domains in Google Cloud Console.
- Keep it in a gitignored `.env` for convenience and so you can swap projects (dev and prod).
- Real secrets (Stripe keys, admin credentials, the Admin SDK service account) must **never** go in client code. Put them in Cloud Functions or a server.

## Pricing

| Plan | Cost | Notes |
| --- | --- | --- |
| Spark | Free | Daily and monthly quotas. No card needed. Some products (Cloud Functions, newer Storage buckets) are not available |
| Blaze | Pay as you go | Free quota included, then billed by usage. Needed for Cloud Functions |

- Set a **budget alert** in Google Cloud on Blaze so a bug cannot surprise you.
- Firestore bills per document read, write and delete, so avoid reading whole collections on every render.

## Common Gotchas

- **"Missing or insufficient permissions"**: a rule denied the request. Check the user is signed in and the rule matches the query.
- **Test mode expires**: default test rules stop working after 30 days. Write real rules.
- **Auth state is async**: render a loading state until `onAuthStateChanged` fires.
- **Unsubscribe listeners**: forgetting `onSnapshot` cleanup causes duplicate updates and extra cost.
- **Old tutorials**: `firebase.firestore()` and `import firebase from "firebase/app"` are the old v8 style. Use the modular imports shown here.
- **Missing index**: a query error with a console link means you need a composite index.
- **Timestamps**: use `serverTimestamp()` for write time, and call `.toDate()` to read a Firestore `Timestamp`.
- **`undefined` values**: Firestore rejects them. Use `null` or leave the field out.
- **Authorized domains**: Google sign-in fails on a new domain until you add it in Auth settings.
- **Document size**: a document is limited to 1 MiB. Use subcollections for growing lists.

### Learn More

- [Firebase Docs](https://firebase.google.com/docs)
- [Get Started with Firebase for Web](https://firebase.google.com/docs/web/setup)
- [Authentication](https://firebase.google.com/docs/auth/web/start)
- [Cloud Firestore](https://firebase.google.com/docs/firestore)
- [Security Rules](https://firebase.google.com/docs/rules)
- [Cloud Storage for Web](https://firebase.google.com/docs/storage/web/start)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)
- [Emulator Suite](https://firebase.google.com/docs/emulator-suite)
- [Pricing](https://firebase.google.com/pricing)
