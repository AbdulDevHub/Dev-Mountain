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
import SiteLinks from "@site/src/components/SiteLinks"

React builds pages out of small pieces called **components**. You describe what the screen should look like for the current data, and when that data changes, React works out which parts of the page are different and updates them for you.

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

1. **A component is a function that returns what to show**, and React calls it again whenever its data changes.
2. **Props come from the parent, and state belongs to the component.** A component can change its own state, but it can only read its props.
3. **Never change state directly.** Make a new list or object and pass it to the setter, because that's how React notices that something is different.
4. **State doesn't change until the next render**, so if you read it right after setting it, you still get the old value.
5. **Every item in a list needs a `key`** that stays with it, such as its id. Its position won't do, because positions shift when the list changes.
6. **You probably don't need `useEffect`.** It's for keeping up with things outside React, such as a timer or a chat server.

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

JSX is the part that looks like HTML, and it has a few rules of its own:

- Curly brackets `{ }` hold any JavaScript value.
- Some names differ from HTML, so write `className` instead of `class`, and `htmlFor` instead of `for`.
- A component returns one outer element. When you don't want an extra box on the page, wrap everything in `<>...</>`.
- Every tag has to be closed, even the ones HTML leaves open, such as `<img />`.
- Component names start with a capital letter, which is how React tells them apart from ordinary tags.
- Whatever you put between a component's tags arrives as a prop called `children`, as in `<Card>this part</Card>`.

## 2. State: What a Component Remembers

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);   // the value, and how to change it
  return <button onClick={() => setCount(count + 1)}>Clicked {count}</button>;
}
```

### The Surprise: State Is a Snapshot

Try making three updates in a row, both ways, and compare where the count ends up. This is real React running on the page.

<StateDemo />

**If the new value depends on the old one, pass a function**, as in `setCount((c) => c + 1)`. React then gives each update the latest value, instead of the one your component saw when it last rendered.

### Make a New One, Don't Change the Old One

React decides whether to update by checking if you handed it a **different** list or object. When you change the old one, it's still the same list as far as React can tell, so the screen may stay as it was.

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
    { when: "Lots of shared state that changes often", pick: [{ name: "Zustand", to: "https://zustand.docs.pmnd.rs" }, { name: "Redux", to: "/resources/frameworks-libraries/redux" }] },
    { when: "It came from a server", pick: [{ name: "TanStack Query", to: "https://tanstack.com/query/latest" }], why: "It handles loading and saved copies" },
    { when: "You can work it out from other state", pick: "Nowhere", why: "Just calculate it: const total = items.length" },
  ]}
/>

## 3. Lists and Keys

```jsx
<ul>
  {items.map((item) => <li key={item.id}>{item.name}</li>)}
</ul>
```

A `key` is a name tag that tells React which item is which. In this demo, add something to the top of the list and watch what goes wrong when the tag is only the item's position.

<KeysDemo />

## 4. Showing Something, or Not

```jsx
{isLoggedIn ? <Dashboard /> : <Login />}
{error && <p>{error}</p>}
{count > 0 && <Badge />}
```

Write `count > 0 &&` rather than `count &&`, because the second one puts a 0 on the page when there's nothing to count.

An `if` doesn't work inside JSX, so when you need one, put it above the `return`:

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

This is a **controlled** input, which means React holds the text and the box shows whatever is in state. It's the usual choice when you need to react to every letter, such as filtering a list while someone types.

**For a simple form**, you can let the browser hold the values and read them all together when the form is sent:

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

An effect runs **after** the page updates. Use one to connect to something React doesn't control, such as a timer, the browser window or a chat server, and return a function that disconnects it again.

```jsx
useEffect(() => {
  const id = setInterval(() => console.log("tick"), 1000);
  return () => clearInterval(id);     // clean up after yourself
}, []);
```

| The list at the end | When it runs |
|---|---|
| `[]` | Once, when the component appears |
| `[userId]` | When the component appears, and again whenever `userId` changes |
| Left out | After every render, which is rarely what you want |

**List everything you use inside the effect.** If you leave something out, the effect keeps working with an old value, which is called a **stale closure**. The React lint rules warn you when you forget one.

**If your effect runs twice while you're developing, that's on purpose.** Strict Mode starts it, cleans it up and starts it again to check that your cleanup works. On the live site it only runs once.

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
| `useMemo`, `useCallback` | Avoid redoing slow work, as explained in the next section |
| `useTransition` | Keep typing smooth while something slow updates |

**Hooks have two rules.** Call them only at the top of a component, never inside an `if` or a loop, because React tells them apart by the order they run in. And call them only from a component or from another hook.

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

Changing `ref.current` doesn't make the component render again, so anything you show on the screen belongs in state instead.

</details>

<details>
<summary>useContext: skip the middle</summary>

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
  const theme = useContext(ThemeContext);   // "dark", however deep this is
  return <div className={theme}>...</div>;
}
```

Before React 19, you had to write `<ThemeContext.Provider value="dark">`. Everything that reads a context renders again when its value changes, so it works best for things that rarely change, such as a theme.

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

[Redux](./redux.md) uses this same idea for a whole app.

</details>

<details>
<summary>Making your own hook</summary>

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

A component renders again when **its state changes**, when **its parent renders**, or when **a context it reads changes**. That's usually fast, because React only touches the parts of the page that are different.

If it really is slow, measure first with the Profiler in React DevTools, so you know which component to fix. Then try these in order:

1. **Move state down** into the component that uses it, so fewer components render when it changes.
2. **Turn on the React Compiler**, which skips unneeded work for you, so you rarely have to write `useMemo` yourself.
3. **Skip the work by hand.** `memo(Component)` skips a component whose props are the same, `useMemo` saves a slow result, and `useCallback` keeps the same function between renders.

```jsx
const sorted = useMemo(() => sortItems(items), [items]);      // redo only when items changes
const save = useCallback(() => onSave(id), [onSave, id]);     // the same function each time
```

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
<summary>Popular helpers</summary>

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
<summary>Words you'll hear</summary>

- **Virtual DOM:** React's own sketch of the page. After each render, it compares the new sketch with the old one to find what changed.
- **Reconciliation:** the name for that comparing step.
- **Hydration:** when the server has already sent ready-made HTML, this is React attaching the clicks to it.
- **Class component:** the older way to write a component, with `this.state`. You'll see it in old code, but you don't need to write new ones.
- **Server Component:** a component that runs on the server and sends only the result, as explained in [Next.js](./nextjs.md).

</details>

**Go deeper** in React's own docs:

<SiteLinks
  sites={[
    { name: "react.dev", icon: "react", to: "https://react.dev", note: "The official guide, with exercises" },
    { name: "You Might Not Need an Effect", icon: "react", to: "https://react.dev/learn/you-might-not-need-an-effect", note: "When to leave useEffect out" },
  ]}
/>
