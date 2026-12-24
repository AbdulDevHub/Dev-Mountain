---
title: Firebase for Web
sidebar_label: Firebase
description: "A Firebase refresher in plain words: logins, saving data, live updates, security rules, putting it online, and what costs money."
tags: [firebase, firestore, auth, backend, cheatsheet]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Firebase is a ready-made backend from Google. Logins, a database and file storage are already running, so your web page talks to them directly and you don't write a server.

Got an error message? Go to [When It Breaks](#7-when-it-breaks).

<Flow
  caption="There's no server of yours in the middle. That's why the rules matter so much."
  play
  loop="Changes come back to the page by themselves"
  steps={[
    { title: "Your page", note: "React, Vue or plain JavaScript" },
    { title: "Who are you?", note: "Authentication" },
    { title: "Are you allowed?", note: "Security rules" },
    { title: "Read or save", note: "Firestore, the database" },
  ]}
/>

## If You Only Remember Five Things

1. **Security rules are the lock on the door.** Anyone can knock, because your page's code is public.
2. **The `apiKey` isn't a secret.** Real secrets, like a Stripe key, never go in the page.
3. **On first load, nobody seems logged in.** Wait for `onAuthStateChanged` before you decide.
4. **You pay for each document you read.** Don't load a whole collection to show ten things.
5. **Stop listening when you leave.** `onSnapshot` gives you a function to call.

## 1. What's in the Box

<div className="lead">

You can use one part or all of them. Most apps need Authentication and Firestore.

</div>

<div className="stack">

| Part | What it does |
|---|---|
| **Authentication** | Logins: email, Google, GitHub, phone |
| **Firestore** | The main database. Start here |
| **Storage** | Photos, videos and other files |
| **Hosting** | Puts your site online |
| **Cloud Functions** | Small pieces of server code, for secrets and scheduled jobs |
| **Realtime Database** | The older database. Still good for "who's online right now" |
| **App Hosting** | For apps that need a server, like [Next.js](./nextjs.md) |
| **Emulators** | Pretend versions on your computer, for safe testing |

</div>

## 2. Connecting

<div className="lead">

Make a project in the [Firebase console](https://console.firebase.google.com/), add a **web app**, and copy its settings into one file.

</div>

```bash
npm install firebase
```

```ts
// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);
export const db = getFirestore(app);
```

The `VITE_` names are for Vite. In Next.js, they start with `NEXT_PUBLIC_` instead.

## 3. Logging In

<div className="lead">

First switch on each way to log in, in the console under **Authentication → Sign-in method**. Then it's one function for each.

</div>

```ts
// src/login.ts
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth } from "./firebase";

export const signUp = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

export const logIn = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const logInWithGoogle = () =>
  signInWithPopup(auth, new GoogleAuthProvider());

export const logOut = () => signOut(auth);
```

### Who's Logged In?

Firebase needs a moment to check, so there are three answers, not two:

| Value | Means | Show |
|---|---|---|
| `undefined` | Still checking | A loading message |
| `null` | Logged out | The login page |
| A `User` | Logged in | The app |

```tsx
// src/useUser.ts
import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "./firebase";

export function useUser() {
  const [user, setUser] = useState<User | null>();
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return user;
}
```

## 4. Saving and Reading Data

<div className="lead">

Firestore is like folders of index cards. A **collection** is a folder, and a **document** is a card with fields on it.

</div>

<Nest
  caption="The path to that card is todos/abc123."
  boxes={[
    { label: "todos", note: "a collection", row: true, inside: [
      { label: "abc123", note: "title: \"Buy tea\", done: false, uid: \"sam\"", on: true },
      { label: "def456", note: "title: \"Call mum\", done: true, uid: \"sam\"" },
    ] },
  ]}
/>

<div className="stack">

| You want to | Use |
|---|---|
| Add a card, with an ID made for you | `addDoc` |
| Save a card under an ID you choose | `setDoc` |
| Change some fields | `updateDoc` |
| Delete a card | `deleteDoc` |
| Read one card | `getDoc` |
| Read several | `getDocs`, with a `query` |
| Keep getting changes | `onSnapshot` |

</div>

```ts
// src/todos.ts
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit,
  orderBy, query, serverTimestamp, setDoc, updateDoc, where,
} from "firebase/firestore";
import { db } from "./firebase";

const todos = collection(db, "todos");

export const addTodo = (uid: string, title: string) =>
  addDoc(todos, {
    uid, title, done: false, createdAt: serverTimestamp(),
  });

export const finishTodo = (id: string) =>
  updateDoc(doc(db, "todos", id), { done: true });

export const removeTodo = (id: string) =>
  deleteDoc(doc(db, "todos", id));

// You choose the id. merge keeps the other fields.
export const saveName = (uid: string, name: string) =>
  setDoc(doc(db, "users", uid), { name }, { merge: true });

export async function getTodo(id: string) {
  const card = await getDoc(doc(db, "todos", id));
  return card.exists() ? card.data() : null;
}

export async function newestTodos(uid: string) {
  const newest = query(
    todos,
    where("uid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(20),
  );
  const cards = await getDocs(newest);
  return cards.docs.map(
    (card) => ({ id: card.id, ...card.data() }));
}
```

**The first time you mix `where` and `orderBy` like this, you'll get an error with a link.** Click it, and Firebase makes the **index** it needs.

### Live Updates

<Compare
  caption="Ask once, or stay on the line."
  items={[
    { level: "ok", title: "getDocs", text: "One answer, then done.\nAsk again to see changes.", note: "Reports, one-off pages" },
    { level: "good", title: "onSnapshot", text: "An answer now, and a new one\neach time something changes.", note: "Chats, shared lists" },
  ]}
/>

```tsx
// src/TodoList.tsx
import { useEffect, useState } from "react";
import {
  collection, onSnapshot, query, where,
} from "firebase/firestore";
import { db } from "./firebase";

type Todo = { id: string; title: string };

export function TodoList({ uid }: { uid: string }) {
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    const mine = query(
      collection(db, "todos"), where("uid", "==", uid));
    const stop = onSnapshot(mine, (cards) => {
      setTodos(cards.docs.map((card) => (
        { id: card.id, title: card.data().title })));
    });
    return stop;          // hang up when you leave the page
  }, [uid]);

  return (
    <ul>
      {todos.map((todo) => <li key={todo.id}>{todo.title}</li>)}
    </ul>
  );
}
```

## 5. Security Rules

<div className="lead">

**Everything is blocked until a rule allows it.** The rules run on Google's computers, so nobody can skip them.

</div>

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      // only your own card
      allow read, write: if request.auth.uid == uid;
    }
    match /todos/{id} {
      allow read, delete: if
        request.auth.uid == resource.data.uid;
      allow create: if
        request.auth.uid == request.resource.data.uid
        && request.resource.data.title is string
        && request.resource.data.title.size() < 200;
      allow update: if
        request.auth.uid == resource.data.uid
        && request.resource.data.uid == resource.data.uid
        && request.resource.data.title is string
        && request.resource.data.title.size() < 200;
    }
  }
}
```

| In a rule | Means |
|---|---|
| `request.auth` | The person asking. If nobody's logged in, the rule fails, which blocks them |
| `resource.data` | The card as it is now |
| `request.resource.data` | The card as they want it to be |

- **Never publish `allow read, write: if true`,** because anyone could read or delete everything.
- **Rules don't filter.** If people may only read their own todos, your query has to ask for only their own, or the whole thing is refused.
- **Asking for a card that doesn't exist is refused too** with these rules, because there's no owner to compare. So `getTodo` can throw an error instead of giving `null`.
- **"Test mode" stops working after 30 days,** so write real rules early.

## 6. What Costs Money?

<div className="lead">

Logins, Firestore and Hosting are free to start. Storing files and running your own server code need a card.

</div>

<Choose
  caption="Limits change, so check the pricing page before you rely on one."
  rows={[
    { when: "Email and Google logins, Firestore, Hosting", pick: "Free to start", why: "The Spark plan. No card needed" },
    { when: "Storing files", pick: "Needs a card", why: "The Blaze plan. Small amounts are still free" },
    { when: "Cloud Functions, App Hosting, logins by text message", pick: "Needs a card", why: "The Blaze plan" },
  ]}
/>

Spark stops when you reach the limit, while Blaze keeps going and sends a bill. So **set a budget alert**, and remember that it only warns you and doesn't switch anything off.

Storage used to work without a card. [That ended in February 2026](https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024).

## 7. When It Breaks

<div className="lead">

Look for the words from your error message, or for what you see on the screen.

</div>

<Choose
  caption="Match the message."
  rows={[
    { when: "\"Missing or insufficient permissions\"", pick: "A rule said no", why: "Are they logged in? Does your query match the rule?" },
    { when: "\"The query requires an index\"", pick: "Click the link in the error" },
    { when: "The login page flashes for logged-in people", pick: "Wait for onAuthStateChanged" },
    { when: "Google login fails on the live site", pick: "Add the address to Authorized domains" },
    { when: "Every update arrives twice", pick: "You didn't stop the old listener" },
    { when: "\"Unsupported field value: undefined\"", pick: "Use null, or leave the field out" },
    { when: "A date looks strange", pick: "Call .toDate() on it" },
    { when: "Code has firebase.firestore()", pick: "It's an old tutorial", why: "Import each function, as on this page" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Anyone can see your apiKey. Why is that fine?", answer: "It only says which project this is. The security rules protect the data." },
    { ask: "What happens if you write no rules?", answer: "Everything is blocked, because nothing is allowed until a rule says so." },
    { ask: "getDocs or onSnapshot for a chat?", answer: "onSnapshot. It sends you each new message." },
    { ask: "Why does currentUser say null right after loading?", answer: "Firebase is still checking. Wait for onAuthStateChanged." },
    { ask: "Where does a Stripe secret key go?", answer: "In Cloud Functions or your own server. Never in the page." },
  ]}
/>

## Extra Details

<details>
<summary>Putting It Online</summary>

```bash
npm install -g firebase-tools
firebase login
firebase init                               # choose what you use
npm run build                               # build first
firebase deploy --only hosting
firebase deploy --only firestore:rules
firebase hosting:channel:deploy preview
```

The last one makes a temporary address you can share.

For a Vite app, the public folder is `dist`, and say **yes** to "single-page app".

`firebase.json` says what to publish, `.firebaserc` says to which project, and `firestore.rules` holds your rules.

</details>

<details>
<summary>Testing Safely with the Emulators</summary>

```bash
firebase emulators:start        # then open http://localhost:4000
```

```ts
// src/emulators.ts
import { connectAuthEmulator } from "firebase/auth";
import { connectFirestoreEmulator } from "firebase/firestore";
import { auth, db } from "./firebase";

if (import.meta.env.DEV) {
  connectAuthEmulator(auth, "http://127.0.0.1:9099");
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
```

The data is wiped when you stop, unless you add `--export-on-exit=./data`, and `--import=./data` next time.

</details>

<details>
<summary>Uploading Files</summary>

```ts
// src/upload.ts
import {
  getDownloadURL, getStorage, ref, uploadBytes,
} from "firebase/storage";

export async function uploadAvatar(uid: string, file: File) {
  const spot = ref(getStorage(), `avatars/${uid}/${file.name}`);
  await uploadBytes(spot, file);
  return getDownloadURL(spot);
}
```

For a progress bar, use `uploadBytesResumable`. Files have their own rules, in `storage.rules`:

```text
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{uid}/{file} {
      allow read: if true;
      allow create, update: if
        request.auth.uid == uid
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType.matches('image/.*');
      allow delete: if request.auth.uid == uid;
    }
  }
}
```

</details>

<details>
<summary>Popup or Redirect for Google Login?</summary>

Use `signInWithPopup`. `signInWithRedirect` fails in most browsers when your site isn't on Firebase Hosting, unless you do [extra setup](https://firebase.google.com/docs/auth/web/redirect-best-practices).

</details>

<details>
<summary>What Firestore Can't Do</summary>

- The normal (Standard) edition has no text search and no joins. Copy the data you need onto the card instead. The paid Enterprise edition [adds both](https://firebase.blog/posts/2026/04/firestore-pipelines-ga/).
- One document holds up to 1 MiB. Put a list that keeps growing in its own collection.

</details>

**Go deeper:** [Firebase for web](https://firebase.google.com/docs/web/setup), [Firestore](https://firebase.google.com/docs/firestore), [security rules](https://firebase.google.com/docs/rules) and [pricing](https://firebase.google.com/pricing).
