---
id: react
title: React
sidebar_label: React
description: "React in plain words: components, props, state, keys, effects and hooks, with moving pictures of the parts that surprise people."
tags: [react, javascript, frontend]
---

import { Choose, Compare, Flow, Nest, Nodes } from "@site/src/components/Diagrams"
import { KeysFilm, StateFilm } from "@site/src/components/ReactFilms"
import QuickCheck from "@site/src/components/QuickCheck"
import SiteLinks from "@site/src/components/SiteLinks"

React builds pages out of small pieces called **components**. You describe what the screen should look like for the current data, and React keeps the page up to date when that data changes.

<Flow
  play
  caption="You never edit the page yourself. You change the data."
  loop="And again, each time something changes"
  steps={[
    { title: "Something Happens", note: "A click, some typing" },
    { title: "State Changes", note: "setCount(1)" },
    { title: "Your Function Runs Again", note: "This is called a render" },
    { title: "React Updates the Page", note: "Only the parts that differ" },
  ]}
/>

Know the basics already? These are the parts that surprise people: [state is a snapshot](#state-is-a-snapshot), [keys](#3-lists-and-keys) and [effects](#6-useeffect-talking-to-the-outside).

## If You Only Remember Six Things

1. **A component is a function that returns what to show**, and React calls it again whenever its data changes.
2. **Props come from the parent, and state belongs to the component.** A component can change its own state, but it can only read its props.
3. **Never change state directly.** Make a new list or object and hand that to React, because that's how React notices that something is different.
4. **State doesn't change until the next render**, so if you read it right after setting it, you still get the old value.
5. **Every item in a list needs a `key`** that stays with it, such as its id.
6. **You probably don't need `useEffect`.** It's for keeping up with things outside React, such as a timer or a chat server.

## 1. Components and Props

<div className="lead">

A component is a function that returns a piece of the page. You use it like an HTML tag, and you hand it data through **props**.

</div>

```jsx
function Product({ name, onAdd }) {
  return (
    <div className="card">
      <h2>{name}</h2>
      <button onClick={() => onAdd(name)}>Add</button>
    </div>
  );
}

function App() {
  const add = (name) => console.log(name);
  return <Product name="Tea" onAdd={add} />;
}
```

Components go inside other components, so a page becomes a tree. **Data goes down as props, and news comes back up through functions** such as `onAdd`:

<Nest
  caption="App holds the cart, and hands each part only what it needs."
  boxes={[
    { label: "App", note: "holds the cart", inside: [
      { label: "Header", note: "gets the number of items" },
      { label: "ProductList", row: true, inside: [
        { label: "Product", note: "gets a name and onAdd", on: true },
        { label: "Product ", note: "gets a name and onAdd", on: true },
      ] },
    ] },
  ]}
/>

### How JSX Differs From HTML

The part that looks like HTML is called **JSX**, and it has a few rules of its own:

<div className="stack">

| You write | What to know |
| --- | --- |
| `{name}` | Curly brackets hold any JavaScript value |
| `className`, `htmlFor` | `class` and `for` already mean something in JavaScript |
| `<>...</>` | A component returns one outer element, and this wraps several without adding a box to the page |
| `<img />` | Every tag has to be closed, even the ones HTML leaves open |
| `<Product />` | A capital letter tells React that it's a component and not an HTML tag |
| `<Card>this part</Card>` | Whatever is between the tags arrives as a prop called `children` |

</div>

## 2. State

<div className="lead">

State is what a component remembers, such as a count or the text in a box. `useState` gives you the value and a **setter**, the function that changes it. When you call the setter, React runs the component again and shows the new value.

</div>

```jsx
import { useState } from "react";

function Counter() {
  // The value, and the setter that changes it
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count}
    </button>
  );
}
```

### State Is a Snapshot

During one render, `count` never changes, not even after you call `setCount`. The new value only arrives with the next render. That's why three updates in a row give 1 if you pass a value, but 3 if you pass a function:

<StateFilm />

**If the new value depends on the old one, pass a function**, as in `setCount((c) => c + 1)`.

### Make a New One, Don't Change the Old One

React checks whether you handed it a **different** list or object. If you change the old one, it's still the same list to React, so the screen may stay as it was.

<Compare
  caption="Adding x to a list of items."
  items={[
    { level: "bad", title: "React may not notice", text: "items.push(x);\nsetItems(items);" },
    { level: "good", title: "A new list each time", text: "setItems([...items, x]);" },
  ]}
/>

These are the other changes you'll make most often:

```jsx
// Remove one
setItems(items.filter((item) => item.id !== id));

// Change one
setItems(
  items.map((item) =>
    item.id === id ? { ...item, done: true } : item
  )
);

// Change one part of an object
setUser({ ...user, name: "Ada" });
```

### Where Should State Live?

Keep it as close as you can to where it's used:

<Choose
  caption="Start at the top of this list, and only move down when you have to."
  rows={[
    { when: "You can work it out from other state", pick: "Nowhere", why: "Just calculate it: const total = items.length" },
    { when: "It came from a server", pick: [{ name: "TanStack Query", to: "https://tanstack.com/query/latest" }], why: "It handles loading and saved copies" },
    { when: "Only one component needs it", pick: "In that component" },
    { when: "Two neighbours need it", pick: "In their shared parent", why: "This is called lifting state up" },
    { when: "Many components need it, far apart", pick: "Context", why: "Theme, language, who's logged in" },
    { when: "Lots of shared state that changes often", pick: [{ name: "Zustand", to: "https://zustand.docs.pmnd.rs" }, { name: "Redux", to: "/resources/frameworks-libraries/redux" }] },
  ]}
/>

## 3. Lists and Keys

<div className="lead">

A `key` is a name tag that tells React which item is which, so it can follow each one when the list changes.

</div>

```jsx
<ul>
  {items.map((item) => <li key={item.id}>{item.name}</li>)}
</ul>
```

It's tempting to use the item's position, but positions shift. Here each row remembers a note, and then Tea is added at the top:

<KeysFilm />

**Use something that belongs to the item, such as its id.** The position is only safe when the list never changes.

## 4. Showing Something, or Not

<div className="lead">

You can't write an `if` inside JSX. Use `?` to choose between two things, and `&&` to show something or nothing.

</div>

<div className="stack">

| You want | You write |
| --- | --- |
| One thing or the other | `{isLoggedIn ? <Dashboard /> : <Login />}` |
| Something or nothing | `{error && <p>{error}</p>}` |
| A different screen altogether | `if (!user) return <Login />;` above the main `return` |

</div>

:::warning[Watch Out for Zero]

`{count && <Badge />}` puts a 0 on the page when there's nothing to count. Write `{count > 0 && <Badge />}`.

:::

## 5. Forms

<div className="lead">

Either React holds what's typed, or the browser does. Let React hold it when you need to react to every letter, and let the browser hold it when you only need the answers at the end.

</div>

### React Holds the Text

This suits a search box that filters a list while someone types. It's called a **controlled** input, because the box always shows what's in state.

```jsx
function Search() {
  const [text, setText] = useState("");
  return (
    <input value={text} onChange={(e) => setText(e.target.value)} />
  );
}
```

### The Browser Holds the Text

This suits a simple form. You read all the values together when the form is sent:

```jsx
function SignUp() {
  function save(formData) {
    console.log(formData.get("email"));
  }
  return (
    <form action={save}>
      <input name="email" type="email" />
      <button>Send</button>
    </form>
  );
}
```

Passing a function to `action` needs React 19. If you also want to show errors or a "sending..." message, look at `useActionState`.

## 6. useEffect: Talking to the Outside

<div className="lead">

An effect connects a component to something React doesn't control, such as a timer, the browser window or a chat server. It runs after the page updates. If it starts something, return a function that stops it again.

</div>

```jsx
useEffect(() => {
  const chat = connect(roomId);      // start
  return () => chat.disconnect();    // clean up
}, [roomId]);                        // again when this changes
```

Say somebody opens room 1, moves to room 2 and then leaves the page:

<Flow
  play
  caption="React always cleans up the old connection before it starts a new one."
  steps={[
    { title: "The Chat Appears", note: "Connect to room 1" },
    { title: "roomId Changes", note: "Disconnect from room 1" },
    { title: "Right After That", note: "Connect to room 2" },
    { title: "The Chat Goes Away", note: "Disconnect from room 2" },
  ]}
/>

The list at the end decides when the effect runs:

| The list | The effect runs |
| --- | --- |
| `[]` | Once, when the component appears |
| `[roomId]` | When the component appears, and again whenever `roomId` changes |
| Left out | After every render, which is rarely what you want |

- **List everything you use inside the effect.** If you leave something out, the effect keeps working with an old value, which is called a **stale closure**. The React lint rules warn you when you forget one.
- **Running twice during development is on purpose.** Strict Mode, a check that many new projects turn on, starts the effect, cleans it up and starts it again to see whether your cleanup works. The live site doesn't do that.

### Do I Need an Effect?

Often you don't, because React has a simpler way:

<Choose
  caption="Most effects in beginner code can be deleted."
  rows={[
    { when: "Work something out from props or state", pick: "No", why: "Calculate it while rendering" },
    { when: "Respond to a click", pick: "No", why: "Do it in the click function" },
    { when: "Reset when a different user is shown", pick: "No", why: "Give the component key={userId}" },
    { when: "Load data", pick: "Better not", why: "Use your framework or TanStack Query" },
    { when: "A timer, a window event, a live connection", pick: "Yes" },
  ]}
/>

## 7. The Other Hooks

<div className="lead">

A **hook** is a function starting with `use` that gives a component an extra power. You've met `useState` and `useEffect`, and these are the others you'll see most.

</div>

<div className="stack">

| Hook | Use it to |
| --- | --- |
| `useRef` | Reach an element on the page, or remember something without rendering again |
| `useContext` | Read a value shared from far above |
| `useReducer` | Keep complicated state changes in one place |
| `useMemo`, `useCallback` | Avoid redoing slow work, as explained in [the next section](#8-when-it-feels-slow) |
| `useTransition` | Keep typing smooth while something slow updates |

</div>

**Hooks have two rules:**

1. Call them at the top of a component, never inside an `if` or a loop, because React tells them apart by the order they run in.
2. Call them only from a component or from another hook.

<details>
<summary>useRef: Reach an Element</summary>

```jsx
function SearchBox() {
  const inputRef = useRef(null);
  return (
    <>
      <input ref={inputRef} />
      <button onClick={() => inputRef.current.focus()}>Search</button>
    </>
  );
}
```

Changing `ref.current` doesn't make the component render again, so anything you show on the screen belongs in state instead.

</details>

<details>
<summary>useContext: Skip the Middle</summary>

Without context, you'd have to pass the same prop through every layer in between, even the ones that never use it. That's called **prop drilling**.

```jsx
const ThemeContext = createContext("light");

function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  );
}

function Toolbar() {
  // "dark", however deep this component is
  const theme = useContext(ThemeContext);
  return <div className={theme}>...</div>;
}
```

Before React 19, you had to write `<ThemeContext.Provider value="dark">`. Everything that reads a context renders again when its value changes, so it works best for things that rarely change, such as a theme.

</details>

<details>
<summary>useReducer: Rules in One Place</summary>

```jsx
function reducer(state, action) {
  switch (action.type) {
    case "add": return { count: state.count + 1 };
    case "reset": return { count: 0 };
    default: throw new Error(`Unknown action: ${action.type}`);
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  return <button onClick={() => dispatch({ type: "add" })}>{state.count}</button>;
}
```

[Redux](./redux.md) uses this same idea for a whole app.

</details>

<details>
<summary>Make Your Own Hook</summary>

When two components need the same hook code, move it into a function whose name starts with `use`, and call that function from both.

```jsx
function useWindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return width;
}
```

Each component that uses it gets its own copy of the state, so they share the code but not the values.

</details>

## 8. When It Feels Slow

<div className="lead">

When a component's state changes, that component and everything inside it render again. That's usually fast, so only change something when you notice a delay.

</div>

<Nodes
  caption="ProductList's state changed, so it and both Products render again. App and Header don't."
  height={210}
  nodes={[
    { id: "App", x: 210, y: 28 },
    { id: "Header", x: 100, y: 104 },
    { id: "ProductList", x: 300, y: 104, on: true },
    { id: "p1", label: "Product", x: 240, y: 180, on: true },
    { id: "p2", label: "Product", x: 360, y: 180, on: true },
  ]}
  edges={[["App", "Header"], ["App", "ProductList"], ["ProductList", "p1"], ["ProductList", "p2"]]}
/>

A component also renders again when a context it reads changes.

**If it really is slow, measure first** with the Profiler in React DevTools, so you know which component to fix. Then try these in order:

1. **Move state down** into the component that uses it, so fewer components render when it changes.
2. **Turn on the React Compiler**, which skips unneeded work for you, so you rarely need `useMemo` or `useCallback`.
3. **Skip the work by hand** with the tools below.

<details>
<summary>memo, useMemo and useCallback</summary>

<div className="stack">

| Tool | What it skips |
| --- | --- |
| `memo(Component)` | Rendering a component whose props are the same |
| `useMemo` | Working out a slow result again |
| `useCallback` | Making a new function on every render |

</div>

```jsx
// Sort again only when items changes
const sorted = useMemo(() => sortItems(items), [items]);

// Keep the same function until onSave or id changes
const save = useCallback(() => onSave(id), [onSave, id]);
```

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between props and state?", answer: "Props come from the parent, and the component can only read them. State belongs to the component itself, so it can change it." },
    { ask: "You call setCount(count + 1) twice. Why does it only go up by 1?", answer: "Both calls see the same old count, so they both set the same number. Use setCount((c) => c + 1), which gets the latest value each time." },
    { ask: "You push to a list and nothing changes on screen. Why?", answer: "It's still the same list, so React sees nothing new. Pass a new one instead, such as [...items, x]." },
    { ask: "Why not use the position as a key?", answer: "When the order changes, each position points at a different item, so what you typed ends up on the wrong row." },
    { ask: "Do you need an effect to work out a total from a list?", answer: "No, because you can calculate it while rendering." },
  ]}
/>

## Extra Details

<details>
<summary>Popular Helpers</summary>

| For | Look at |
|---|---|
| Pages and links | [React Router](https://reactrouter.com), [TanStack Router](https://tanstack.com/router/latest), or a framework like [Next.js](./nextjs.md) |
| Data from a server | [TanStack Query](https://tanstack.com/query/latest), [SWR](https://swr.vercel.app) |
| Shared state | [Zustand](https://zustand.docs.pmnd.rs), [Redux Toolkit](./redux.md), [Jotai](https://jotai.org) |
| Big forms | [React Hook Form](https://react-hook-form.com) |
| Styling | [Tailwind](../web-fundamentals/tailwind-cheatsheet.md), [CSS Modules](https://github.com/css-modules/css-modules) |
| Testing | [Vitest](https://vitest.dev) and [React Testing Library](https://testing-library.com/react) |

</details>

<details>
<summary>Words You'll Hear</summary>

| Word | In plain words |
| --- | --- |
| **Virtual DOM** | React's own sketch of the page. After each render, it compares the new sketch with the old one to find what changed |
| **Reconciliation** | The name for that comparing step |
| **Hydration** | When the server has already sent ready-made HTML, this is React attaching the clicks to it |
| **Class component** | The older way to write a component, with `this.state`. You'll see it in old code, but you don't need to write new ones |
| **Server Component** | A component that runs on the server and sends only the result, as explained in [Next.js](./nextjs.md) |

</details>

**Go deeper** in React's own docs:

<SiteLinks
  sites={[
    { name: "react.dev", icon: "react", to: "https://react.dev", note: "The official guide, with exercises" },
    { name: "You Might Not Need an Effect", icon: "react", to: "https://react.dev/learn/you-might-not-need-an-effect", note: "When to leave useEffect out" },
  ]}
/>
