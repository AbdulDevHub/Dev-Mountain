---
title: Redux Toolkit
sidebar_label: Redux Toolkit
description: "A Redux Toolkit refresher in plain words: the store, actions and slices, loading data and Next.js."
tags: [redux, redux-toolkit, react, state-management, typescript, cheatsheet]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import { StoreFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Redux keeps your app's shared data in **one place**, and lets you change it in **one way**. Think of a bank: you can't walk into the vault, so you fill in a slip, and the teller updates your account.

Not sure you need it? Start with [Do I Need It?](#2-do-i-need-it)

<Flow
  caption="Data only travels in this circle, so you can always tell what changed and why."
  play
  loop="The screen is ready for the next click"
  steps={[
    { title: "Click", note: "In a component" },
    { value: "dispatch", title: "Send an action", note: "The slip: what happened" },
    { value: "reducer", title: "Work out the new state", note: "The teller" },
    { value: "store", title: "Save it", note: "The vault" },
    { title: "Screen updates", note: "Only parts that use it" },
  ]}
/>

## If You Only Remember Five Things

1. **Store:** the one place all shared data lives.
2. **Action:** a note saying what happened, like `counter/addBy`.
3. **Reducer:** the function that turns the old state and an action into the new state.
4. **Slice:** the state, reducers and actions for one feature, kept together.
5. **Always use Redux Toolkit.** Plain Redux from old tutorials takes far more code.

## 1. Watch a Store Change

<div className="lead">

Every change is an action, and the reducer always works out the new state from the old one.

</div>

<StoreFilm />

In plain JavaScript, an action is only an object with a name and maybe a value:

```js
{ type: "counter/addBy", payload: 5 }
```

## 2. Do I Need It?

<div className="lead">

Often, no. Start at the top of this list and only go down when it hurts.

</div>

<Choose
  caption="Most apps need something for server data, and very little else."
  rows={[
    { when: "One component, or a few close together", pick: "useState" },
    { when: "Rarely changes: theme, language, who's logged in", pick: "Context" },
    { when: "A bit of shared state", pick: [{ name: "Zustand", to: "https://zustand.docs.pmnd.rs/" }], why: "Much less to set up" },
    { when: "Data from a server", pick: [{ name: "RTK Query", to: "https://redux-toolkit.js.org/rtk-query/overview" }, { name: "TanStack Query", to: "https://tanstack.com/query/latest" }] },
    { when: "Lots of shared state, a big team, and you want a full history", pick: [{ name: "Redux Toolkit", to: "https://redux-toolkit.js.org/" }] },
  ]}
/>

## 3. Setting It Up

<div className="lead">

Write a slice for each feature, put the slices in a store, and wrap your app in it. Steps 2 to 4 only happen once.

</div>

```bash
npm install @reduxjs/toolkit react-redux
```

### Step 1: A Slice for Each Feature

```ts
// src/features/counter/counterSlice.ts
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

const initialState = { value: 0 };

const counterSlice = createSlice({
  name: "counter",
  initialState,
  reducers: {
    increment(state) {
      state.value += 1;  // safe here, see section 4
    },
    addBy(state, action: PayloadAction<number>) {
      state.value += action.payload;  // what came with the action
    },
    reset: () => initialState,
  },
});

export const { increment, addBy, reset } = counterSlice.actions;
export default counterSlice.reducer;
```

### Step 2: Put the Slices in a Store

```ts
// src/app/store.ts
import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "../features/counter/counterSlice";

export const store = configureStore({
  reducer: { counter: counterReducer },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### Step 3: Make Hooks That Know Your Types

```ts
// src/app/hooks.ts
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

### Step 4: Wrap Your App

Now every component can reach the store:

```tsx
// src/main.tsx
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { store } from "./app/store";
import { Counter } from "./features/counter/Counter";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <Counter />
  </Provider>
);
```

### Step 5: Read and Change It

`useAppSelector` reads a value, and `dispatch` sends an action:

```tsx
// src/features/counter/Counter.tsx
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { increment, addBy } from "./counterSlice";

export function Counter() {
  const value = useAppSelector((state) => state.counter.value);
  const dispatch = useAppDispatch();

  return (
    <>
      <p>{value}</p>
      <button onClick={() => dispatch(increment())}>+1</button>
      <button onClick={() => dispatch(addBy(5))}>+5</button>
    </>
  );
}
```

## 4. The Rules Inside a Reducer

<div className="lead">

Inside a reducer, you can write as if you're changing the state. A library called **Immer** turns that into a new copy behind the scenes.

</div>

<Compare
  caption="Do one or the other, never both."
  items={[
    { level: "good", title: "Change the draft", text: "todos.push(todo);", note: "Return nothing" },
    { level: "good", title: "Or return something new", text: "return todos.filter(\n  (t) => !t.done);", note: "Change nothing" },
  ]}
/>

- **This only works inside a reducer.** Anywhere else, changing the state gives an error while you're developing.
- **Don't wait, make random numbers or call the network in here,** because the same input must always give the same result.

## 5. Loading Data: RTK Query

<div className="lead">

You describe the requests, and RTK Query writes the hooks, remembers the answers, and tracks loading and errors.

</div>

```ts
// src/services/postsApi.ts
import {
  createApi, fetchBaseQuery,
} from "@reduxjs/toolkit/query/react";

export interface Post { id: number; title: string }

export const postsApi = createApi({
  reducerPath: "postsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Post"],
  endpoints: (build) => ({
    // a query reads
    getPosts: build.query<Post[], void>({
      query: () => "posts",
      providesTags: ["Post"],
    }),
    // a mutation changes something
    addPost: build.mutation<Post, Partial<Post>>({
      query: (body) => ({ url: "posts", method: "POST", body }),
      invalidatesTags: ["Post"],
    }),
  }),
});

export const { useGetPostsQuery, useAddPostMutation } = postsApi;
```

Add it to the store. You need both lines, because without the second one nothing refreshes:

```ts
// src/app/storeWithApi.ts
import { configureStore } from "@reduxjs/toolkit";
import { postsApi } from "../services/postsApi";

export const store = configureStore({
  reducer: { [postsApi.reducerPath]: postsApi.reducer },
  middleware: (getDefault) =>
    getDefault().concat(postsApi.middleware),
});
```

Then use the hooks it made for you:

```tsx
// src/features/posts/Posts.tsx
import {
  useAddPostMutation, useGetPostsQuery,
} from "../../services/postsApi";

export function Posts() {
  const { data: posts, isLoading, error } = useGetPostsQuery();
  const [addPost, { isLoading: saving }] = useAddPostMutation();

  if (isLoading) return <p>Loading...</p>;
  if (error || !posts) return <p>Something went wrong</p>;
  return (
    <>
      <ul>
        {posts.map((post) => <li key={post.id}>{post.title}</li>)}
      </ul>
      <button disabled={saving}
        onClick={() => addPost({ title: "New" })}>
        Add
      </button>
    </>
  );
}
```

- **Tags connect the two.** One says "this list shows Posts" and the other says "this button changes Posts", so pressing the button loads the list again.
- **Two components that ask for the same data share one request.**

## 6. When Something's Off

<div className="lead">

Find what you're seeing, then try the fix next to it.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "A component renders again and again", pick: "Your selector makes a new list each time", why: "Wrap .filter or .map in createSelector" },
    { when: "\"A non-serializable value was detected\"", pick: "Store plain data only", why: "No Date, Map, class or function. Save dates as text" },
    { when: "RTK Query never refreshes", pick: "The middleware line is missing" },
    { when: "Two copies of the same data disagree", pick: "Keep it in one place", why: "Don't copy props or server data into a slice" },
    { when: "Nothing happens on dispatch(increment)", pick: "Add the brackets: increment()" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What are the steps from a click to a new screen?", answer: "The component dispatches an action, the reducer works out the new state, the store saves it, and the screen updates." },
    { ask: "What's in a slice?", answer: "The state, reducers and actions for one feature." },
    { ask: "Why is state.value += 1 allowed in a reducer?", answer: "Immer turns it into a new copy behind the scenes. It isn't allowed anywhere else." },
    { ask: "Where should data from your server go?", answer: "In RTK Query or TanStack Query, not a slice you fill by hand." },
    { ask: "You only need to share a theme. Redux?", answer: "No, because Context is enough for things that rarely change." },
  ]}
/>

## Extra Details

<details>
<summary>createAsyncThunk: Loading Data by Hand</summary>

A **thunk** is an action that can wait. Use RTK Query for ordinary loading, and this for unusual cases.

```ts
// src/features/user/userSlice.ts
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

interface User { id: string; name: string }

export const fetchUser = createAsyncThunk(
  "user/fetch",
  async (id: string) => {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) throw new Error("User not found");
    return (await res.json()) as User;
  },
);

interface UserState {
  data: User | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: UserState = {
  data: null, status: "idle", error: null,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {},
  extraReducers: (builder) => {  // react to actions made elsewhere
    builder
      .addCase(fetchUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.status = "idle";
        state.data = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Something went wrong";
      });
  },
});

export default userSlice.reducer;
```

Start it with `dispatch(fetchUser("42"))`. To send back your own error details, use `rejectWithValue`.

</details>

<details>
<summary>With Next.js</summary>

A server handles many visitors at once, and one shared store could show one person's data to another. So make a new store for each visit.

```ts
// src/lib/store.ts
import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "../features/counter/counterSlice";

export const makeStore = () =>
  configureStore({ reducer: { counter: counterReducer } });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
```

```tsx
// src/lib/StoreProvider.tsx
"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./store";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore);  // made once, then kept
  return <Provider store={store}>{children}</Provider>;
}
```

Wrap `{children}` with it in `app/layout.tsx`, and make the hooks from step 3 import their types from this file. Files that use Redux hooks need `"use client"`. Load most data on the server, and keep Redux for things like a cart or filters.

</details>

<details>
<summary>Handy Extras</summary>

- **`createSelector`** remembers a result until its inputs change.
- **`createEntityAdapter`** stores a list by id, so finding and updating one item is quick.
- **`selectors`** can live in the slice: `selectors: { selectValue: (state) => state.value }`.
- **RTK Query options:** `skip` (don't ask yet), `pollingInterval` (ask again every few seconds) and `refetchOnFocus` (needs `setupListeners(store.dispatch)`).
- **Organise by feature,** such as `features/cart/`, not by kind of file.
- **Redux DevTools** is a browser extension. `configureStore` connects to it by itself.

</details>

**Go deeper:** [Redux Essentials tutorial](https://redux.js.org/tutorials/essentials/part-1-overview-concepts), [Redux Toolkit docs](https://redux-toolkit.js.org), [RTK Query](https://redux-toolkit.js.org/rtk-query/overview) and [using it with Next.js](https://redux-toolkit.js.org/usage/nextjs).
