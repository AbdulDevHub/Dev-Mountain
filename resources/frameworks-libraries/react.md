---
id: react
title: React
sidebar_label: React
description: "A React refresher in plain words: components, props, state, effects and keys, with live demos of the parts that surprise people."
tags: [react, javascript, frontend]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import { StateDemo, KeysDemo } from "@site/src/components/Playground"
import QuickCheck from "@site/src/components/QuickCheck"

React builds pages out of small pieces called **components**. You describe what the screen should look like for the current data, and React changes the page to match.

<Flow
  caption="You never edit the page yourself. You change the data."
  loop="And again, each time something changes"
  steps={[
    { title: "Something happens", note: "A click, some typing" },
    { title: "State changes", note: "setCount(1)" },
    { title: "Your function runs again", note: "A render" },
    { title: "React updates the page", note: "Only the parts that differ" },
  ]}
/>

## If You Only Remember Six Things

1. **A component is a function that returns what to show.**
2. **Props come from the parent** and can't be changed. **State belongs to the component** and can.
3. **Never change state directly.** Make a new list or object, and pass it to the setter.
4. **State doesn't change until the next render.**
5. **Every item in a list needs a `key`,** such as its id. Not its position.
6. **You probably don't need `useEffect`.** It's for things outside React.

## 1. Components and Props

<Nest
  caption="A page is a tree of components. Data goes down as props, and news comes back up through functions."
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
  return <Product name="Tea" onAdd={(name) => console.log(name)} />;
}
```

**The rules of JSX,** the HTML-like part:

- `{ }` holds any JavaScript value.
- Write `className` instead of `class`, and `htmlFor` instead of `for`.
- Return one outer element. `<>...</>` works when you don't want an extra box.
- Close every tag: `<img />`.
- Component names start with a capital letter.
- Whatever you put between the tags arrives as `children`: `<Card>this part</Card>`.

## 2. State: What a Component Remembers

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);   // the value, and how to change it
  return <button onClick={() => setCount(count + 1)}>Clicked {count}</button>;
}
```

### The Surprise: State Is a Snapshot

Run three updates in a row, both ways. This is real React.

<StateDemo />

**If the new value depends on the old one, pass a function:** `setCount((c) => c + 1)`.

### Make a New One, Don't Change the Old One

React checks whether you handed it a **different** list or object. If you change the old one, it sees nothing new.

<Compare
  caption="The same goes for objects: setUser({ ...user, name: 'Ada' })."
  items={[
    { level: "bad", title: "React may not notice", text: "items.push(x);\nsetItems(items);" },
    { level: "good", title: "A new list each time", text: "setItems([...items, x]);\nsetItems(items.filter(\n  (i) => i.id !== id));" },
  ]}
/>

### Where Should State Live?

<Choose
  caption="Keep it as close as you can to where it's used."
  rows={[
    { when: "Only one component needs it", pick: "In that component" },
    { when: "Two neighbours need it", pick: "In their shared parent", why: "This is called lifting state up" },
    { when: "Many components, far apart", pick: "Context", why: "Theme, language, who's logged in" },
    { when: "Lots of shared state that changes often", pick: "Zustand or Redux" },
    { when: "It came from a server", pick: "TanStack Query", why: "It handles loading and saved copies" },
    { when: "You can work it out from other state", pick: "Nowhere", why: "Just calculate it: const total = items.length" },
  ]}
/>

## 3. Lists and Keys

```jsx
<ul>
  {items.map((item) => <li key={item.id}>{item.name}</li>)}
</ul>
```

A `key` is a name tag, so React knows which item is which. Add something to the top and see what happens when the tag is just the position.

<KeysDemo />

## 4. Showing Something, or Not

```jsx
{isLoggedIn ? <Dashboard /> : <Login />}
{error && <p>{error}</p>}
{count > 0 && <Badge />}
```

Write `count > 0 &&`, not `count &&`. The second one shows a 0 on the page when there's nothing.

You can't use `if` inside JSX. Use it above the `return`:

```jsx
if (!user) return <Login />;
return <Dashboard user={user} />;
```

## 5. Forms

```jsx
function Search() {
  const [text, setText] = useState("");
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}
```

This is a **controlled** input: React holds the text. It's the usual choice when you react to every letter.

**For a simple form,** let the browser hold the values and read them all at the end:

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

Passing a function to `action` needs React 19. For errors and a "sending..." state, see `useActionState`.

## 6. useEffect: Talking to the Outside

An effect runs **after** the page updates. Use it to connect to something React doesn't control: a timer, the browser window, a chat server.

```jsx
useEffect(() => {
  const id = setInterval(() => console.log("tick"), 1000);
  return () => clearInterval(id);     // clean up after yourself
}, []);
```

| The list at the end | When it runs |
|---|---|
| `[]` | Once, when the component appears |
| `[userId]` | Then, and again whenever `userId` changes |
| Left out | After every render. Rarely what you want |

**List everything you use inside.** Otherwise the effect keeps an old value, which is called a **stale closure**. The React lint rules warn you.

**Runs twice while developing?** That's on purpose: Strict Mode checks that your cleanup works. It runs once on the live site.

### Do I Need an Effect?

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

A **hook** is a function starting with `use` that gives a component an extra power.

| Hook | Use it to |
|---|---|
| `useRef` | Reach an element on the page, or remember something without rendering again |
| `useContext` | Read a value shared from far above |
| `useReducer` | Keep complicated state changes in one place |
| `useMemo`, `useCallback` | Avoid redoing slow work. See below |
| `useTransition` | Keep typing smooth while something slow updates |

**Two rules:** only call hooks at the top of a component, never inside an `if` or a loop. And only call them from a component or another hook.

<details>
<summary>useRef: reach an element</summary>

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

Changing `ref.current` doesn't render again, so don't use it for things you show.

</details>

<details>
<summary>useContext: skip the middle</summary>

Without it, you'd pass the same prop through every layer, which is called **prop drilling**.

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
  const theme = useContext(ThemeContext);   // "dark", however deep this is
  return <div className={theme}>...</div>;
}
```

Before React 19, you had to write `<ThemeContext.Provider value="dark">`. Everything that reads a context renders again when its value changes, so keep fast-changing things out of it.

</details>

<details>
<summary>useReducer: rules in one place</summary>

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

[Redux](./redux.md) is this same idea for a whole app.

</details>

<details>
<summary>Making your own hook</summary>

Move hook code into a function whose name starts with `use`, and share it.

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

Each component that uses it gets its own copy of the state.

</details>

## 8. When It Feels Slow

A component renders again when **its state changes**, **its parent renders**, or **a context it reads changes**. That's usually fast, because React only touches what's different on the page.

If it really is slow, measure first with the Profiler in React DevTools. Then:

1. **Move state down,** so fewer components render.
2. **Turn on the React Compiler.** It skips unneeded work for you, so you rarely write `useMemo` yourself.
3. **By hand:** `memo(Component)` skips a component whose props are the same. `useMemo` saves a slow result, and `useCallback` keeps the same function.

```jsx
const sorted = useMemo(() => sortItems(items), [items]);      // redo only when items changes
const save = useCallback(() => onSave(id), [onSave, id]);     // the same function each time
```

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What's the difference between props and state?", answer: "Props come from the parent and can't be changed. State belongs to the component and can." },
    { ask: "You call setCount(count + 1) twice. Why does it only go up by 1?", answer: "Both see the same old count. Use setCount((c) => c + 1)." },
    { ask: "You push to a list and nothing changes on screen. Why?", answer: "It's still the same list, so React sees nothing new. Pass a new one: [...items, x]." },
    { ask: "Why not use the position as a key?", answer: "When the order changes, positions point at different items, so what you typed ends up on the wrong row." },
    { ask: "Do you need an effect to work out a total from a list?", answer: "No. Calculate it while rendering." },
  ]}
/>

## Extra Details

<details>
<summary>Popular helpers</summary>

| For | Look at |
|---|---|
| Pages and links | React Router, TanStack Router, or a framework like [Next.js](./nextjs.md) |
| Data from a server | TanStack Query, SWR |
| Shared state | Zustand, [Redux Toolkit](./redux.md), Jotai |
| Big forms | React Hook Form |
| Styling | [Tailwind](../web-fundamentals/tailwind-cheatsheet.md), CSS Modules |
| Testing | Vitest and React Testing Library |

</details>

<details>
<summary>Words you'll hear</summary>

- **Virtual DOM:** React's own sketch of the page. It compares the new sketch with the old one.
- **Reconciliation:** that comparing step.
- **Hydration:** the server sent ready-made HTML, and React attaches the clicks to it.
- **Class component:** the older way, with `this.state`. You'll see it in old code, but don't write new ones.
- **Server Component:** runs on the server and sends only the result. See [Next.js](./nextjs.md).

</details>

**Go deeper:** [react.dev](https://react.dev), especially [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect).
