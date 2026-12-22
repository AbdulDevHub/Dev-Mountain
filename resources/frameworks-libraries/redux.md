---
title: Redux Toolkit
sidebar_label: Redux Toolkit
description: Redux Toolkit cheatsheet covering store setup, slices, typed hooks, async thunks, RTK Query, DevTools and Next.js App Router usage.
tags: [redux, redux-toolkit, react, state-management, typescript, cheatsheet]
---

Redux Toolkit (RTK) is the official, modern way to write Redux. It removes the boilerplate of the old `createStore` style and ships with Immer, thunks, DevTools and RTK Query built in.

:::tip Related
Know [React](./react.md) hooks and Context first. Redux is the next step when plain state stops scaling.
:::

## When to Use Redux

| Need | Pick |
| --- | --- |
| State for one component or a small subtree | `useState` / `useReducer` |
| Rarely changing values (theme, locale, current user) | Context |
| Small shared client state, minimal setup | Zustand |
| Large shared state, many features, strict structure, time-travel debugging | Redux Toolkit |
| Server data (caching, loading, refetching) | RTK Query or TanStack Query |

- Context re-renders every consumer on any change, so it suits low-frequency data.
- Pick Redux when many parts of the app read and write the same state, or a team needs one predictable pattern.
- Do not put server data in Redux by hand. Use RTK Query for that.

## Install

```bash
npm install @reduxjs/toolkit react-redux
```

## Store Setup

```ts
// src/app/store.ts
import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "../features/counter/counterSlice";

export const store = configureStore({
  reducer: {
    counter: counterReducer,
  },
});

// Types inferred from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

`configureStore` combines reducers, adds the thunk middleware and turns on Redux DevTools automatically.

### Provider

```tsx
// src/main.tsx
import { Provider } from "react-redux";
import { store } from "./app/store";

root.render(
  <Provider store={store}>
    <App />
  </Provider>
);
```

## Slices

A slice holds the state, reducers and actions for one feature.

```ts
// src/features/counter/counterSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface CounterState {
  value: number;
}

const initialState: CounterState = { value: 0 };

const counterSlice = createSlice({
  name: "counter",
  initialState,
  reducers: {
    increment(state) {
      state.value += 1; // "mutating" is safe, Immer handles it
    },
    addBy(state, action: PayloadAction<number>) {
      state.value += action.payload;
    },
    reset: () => initialState,
  },
});

export const { increment, addBy, reset } = counterSlice.actions;
export default counterSlice.reducer;
```

- Action types are generated for you, for example `counter/increment`.
- Keep slices by feature (`features/todos`, `features/auth`), not by file type.
- Selectors can live in the slice via a `selectors` field: `selectors: { selectValue: (s) => s.value }`.

## Typed Hooks

Create typed versions once, then use them everywhere instead of the plain hooks.

```ts
// src/app/hooks.ts
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

```tsx
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { increment, addBy } from "./counterSlice";

export function Counter() {
  const value = useAppSelector((state) => state.counter.value);
  const dispatch = useAppDispatch();

  return (
    <>
      <span>{value}</span>
      <button onClick={() => dispatch(increment())}>+1</button>
      <button onClick={() => dispatch(addBy(5))}>+5</button>
    </>
  );
}
```

- Select the smallest piece of state you need. A component re-renders when its selected value changes.
- Never return a new object or array from a selector without memoizing (`createSelector`), or it re-renders every time.

## Async Logic With createAsyncThunk

```ts
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const fetchUser = createAsyncThunk(
  "user/fetch",
  async (id: string, { rejectWithValue }) => {
    const res = await fetch(`/api/users/${id}`);
    if (!res.ok) return rejectWithValue("User not found");
    return (await res.json()) as { id: string; name: string };
  }
);

interface UserState {
  data: { id: string; name: string } | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const userSlice = createSlice({
  name: "user",
  initialState: { data: null, status: "idle", error: null } as UserState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.status = "idle";
        state.data = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as string) ?? action.error.message ?? "Error";
      });
  },
});
```

```ts
dispatch(fetchUser("42"));
```

- Each thunk gives three actions: `pending`, `fulfilled`, `rejected`.
- Use `createAsyncThunk.withTypes<{ state: RootState; dispatch: AppDispatch }>()` once to avoid retyping in every thunk.
- Use `extraReducers` to respond to actions defined outside the slice.

## RTK Query Basics

RTK Query handles fetching, caching, loading flags and refetching, and generates hooks.

```ts
// src/services/postsApi.ts
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface Post {
  id: number;
  title: string;
}

export const postsApi = createApi({
  reducerPath: "postsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Post"],
  endpoints: (build) => ({
    getPosts: build.query<Post[], void>({
      query: () => "posts",
      providesTags: ["Post"],
    }),
    addPost: build.mutation<Post, Partial<Post>>({
      query: (body) => ({ url: "posts", method: "POST", body }),
      invalidatesTags: ["Post"],
    }),
  }),
});

export const { useGetPostsQuery, useAddPostMutation } = postsApi;
```

Wire it into the store:

```ts
export const store = configureStore({
  reducer: {
    [postsApi.reducerPath]: postsApi.reducer,
  },
  middleware: (getDefault) => getDefault().concat(postsApi.middleware),
});
```

Use it in a component:

```tsx
const { data: posts, isLoading, error } = useGetPostsQuery();
const [addPost, { isLoading: saving }] = useAddPostMutation();
```

- Queries are cached by endpoint and arguments. Two components asking for the same data share one request.
- `providesTags` and `invalidatesTags` refetch data automatically after a mutation.
- Import from `@reduxjs/toolkit/query/react` to get hooks.
- Handy options: `skip`, `pollingInterval`, `refetchOnFocus` (needs `setupListeners(store.dispatch)`).

## Redux DevTools

- Install the Redux DevTools browser extension. `configureStore` connects to it with no setup (in development).
- You can inspect every action, the state diff, and time travel by jumping between actions.
- Name actions and slices clearly, since they show up in the log.

## Next.js App Router

On the server, a module level store is shared between requests, which can leak one user's data to another. Create the store **per request** and keep it stable on the client.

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
// src/app/StoreProvider.tsx
"use client";

import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "../lib/store";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(makeStore); // created once per client mount
  return <Provider store={store}>{children}</Provider>;
}
```

```tsx
// src/app/layout.tsx (Server Component)
import { StoreProvider } from "./StoreProvider";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
```

- Redux hooks only work in Client Components, so any file using them needs `"use client"`.
- Do not call `makeStore()` directly in the render body. That makes a new store on every render and loses state.
- Fetch most data in Server Components. Keep Redux for interactive client state (cart, filters, UI).

## Common Gotchas

- **Immer rule**: either mutate the draft or return a new value from a reducer, never both.
- **Do not mutate state outside a reducer.** State is frozen in development, so you get an error.
- **Non-serializable values** (class instances, `Date`, `Map`, functions, Promises) trigger a console warning from the serializability check. Store ISO strings or plain objects instead.
- **Only plain objects as actions.** Use thunks for async work, never dispatch a Promise.
- **Do not copy props into the store.** Keep one source of truth.
- **Normalize lists** with `createEntityAdapter` when you look items up by id.
- **Forgot the middleware** for RTK Query: caching and refetching silently fail without `api.middleware`.
- **Do not use legacy `createStore`.** It is deprecated. Use `configureStore`.
- **Selector returns a new reference** each call (like `.filter(...)`): memoize with `createSelector` to avoid extra renders.

### Learn More

- [Redux Toolkit Docs](https://redux-toolkit.js.org)
- [Redux Essentials Tutorial](https://redux.js.org/tutorials/essentials/part-1-overview-concepts)
- [Usage With TypeScript](https://redux-toolkit.js.org/usage/usage-with-typescript)
- [RTK Query Overview](https://redux-toolkit.js.org/rtk-query/overview)
- [React Redux Docs](https://react-redux.js.org)
- [Redux With Next.js](https://redux-toolkit.js.org/usage/nextjs)
- [Redux Style Guide](https://redux.js.org/style-guide/)
