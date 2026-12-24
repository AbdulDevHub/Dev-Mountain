---
id: angular
title: Angular
sidebar_label: Angular
description: "An Angular refresher in plain words: components, signals, templates, services, routing, loading data and forms, written for Angular 22."
tags: [angular, typescript, frontend, signals]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Angular is Google's all-in-one kit for building web apps. React gives you the engine and lets you choose the rest, while Angular gives you the whole car: pages, forms, data loading and testing all come in the box and fit together.

Know React already? Read [Coming From React?](#coming-from-react) first.

<Flow
  caption="You change a signal, and Angular updates only the parts of the page that read it."
  play
  loop="And again, each time something changes"
  steps={[
    { title: "Something happens", note: "A click, some typing" },
    { title: "A signal changes", note: "count.set(1)" },
    { title: "Angular knows who read it", note: "It kept a list" },
    { title: "Those parts update", note: "Nothing else is touched" },
  ]}
/>

## If You Only Remember Six Things

1. **A component is a class plus a template.** The class holds the data, and the template is the HTML.
2. **A signal is a box with a value in it.** Read it with `count()`, change it with `count.set(5)`.
3. **`computed` works things out from other signals** and stays up to date by itself.
4. **`[square]` sends data in, `(round)` listens for events out.**
5. **Shared code lives in a service.** You ask for it with `inject()` instead of building it yourself.
6. **Old tutorials look different,** so if you see `NgModule`, `*ngIf` or zone.js, it's the older style.

## 1. Start a Project

<div className="lead">

The **CLI** (command-line tool) creates the files, runs the app, tests it and builds it.

</div>

```bash
npx @angular/cli new my-app
cd my-app
npx ng serve                        # open http://localhost:4200
npx ng generate component product   # makes the files for you
```

## 2. A Component

<div className="lead">

A component is a class with a label on top. The label says which tag to use and what the HTML looks like.

</div>

```ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',  // the tag you write: <app-counter />
  template: `
    <button (click)="add()">Clicked {{ count() }}</button>
  `,
})
export class Counter {
  count = signal(0);

  add() {
    this.count.update((c) => c + 1);
  }
}
```

`@Component` is a **decorator**: a label that tells Angular what the class below it is for. Bigger templates go in their own file, with `templateUrl` in place of `template`.

### The Four Kinds of Brackets

<div className="stack">

| You write | It means | Example |
|---|---|---|
| `{{ }}` | Show this value as text | `{{ name() }}` |
| `[ ]` | Send a value **in** | `[disabled]="saving()"` |
| `( )` | Listen for something coming **out** | `(click)="save()"` |
| `[( )]` | Both at once | `[(open)]="menuOpen"` |

</div>

## 3. Signals

<div className="lead">

Picture a spreadsheet: change one cell, and every cell with a formula that uses it updates.

</div>

<div className="stack">

| Tool | Spreadsheet version | Use it for |
|---|---|---|
| `signal` | A cell you type in | Data that changes |
| `computed` | A cell with a formula | Anything you can work out |
| `effect` | A macro that runs on a change | Things outside Angular: storage, charts |

</div>

```ts
import { computed, effect, signal } from '@angular/core';

export class Cart {
  prices = signal([4, 6]);
  total = computed(() =>
    this.prices().reduce((a, b) => a + b, 0));

  constructor() {
    effect(() => {
      localStorage.setItem('total', String(this.total()));
    });
  }

  add(price: number) {
    this.prices.update((old) => [...old, price]);
  }
}
```

<Compare
  caption="A signal only notices when you hand it a new value."
  items={[
    { level: "bad", title: "Angular may not notice", text: "this.prices().push(5);" },
    { level: "good", title: "A new list each time", text: "this.prices.update(\n  (old) => [...old, 5]);" },
  ]}
/>

**Reach for `computed` before `effect`.** Using an effect to copy one signal into another is the most common beginner mistake.

## 4. Showing Things, or Not

<div className="lead">

The template has its own `@if` and `@for`, so you decide right in the HTML what to show.

</div>

```html
@if (user(); as u) {
  <p>Hello {{ u.name }}</p>
} @else {
  <a href="/login">Log in</a>
}

@for (item of items(); track item.id) {
  <li>{{ item.name }}</li>
} @empty {
  <li>Nothing here yet.</li>
}

@defer (on viewport) {
  <app-big-chart />
} @placeholder {
  <p>Scroll down to load the chart.</p>
}
```

- **`track`** is a name tag for each item, like `key` in React. Use its id.
- **`@defer`** downloads that part only when it's needed, which makes the first load faster.

## 5. Parent and Child

<div className="lead">

Data goes down to a child through `input()`. News comes back up through `output()`.

</div>

<Nest
  caption="The child doesn't know about the cart. It only says that something was added."
  boxes={[
    { label: "App", note: "holds the cart", inside: [
      { label: "Product", note: "input: name. output: added", on: true },
    ] },
  ]}
/>

```ts
import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-product',
  template: `
    <h2>{{ name() }}</h2>
    <button (click)="added.emit(name())">Add</button>
  `,
})
export class Product {
  name = input.required<string>();
  added = output<string>();
}

@Component({
  selector: 'app-shop',
  imports: [Product],  // list every component your template uses
  template: `
    <app-product name="Tea" (added)="cart.set($event)" />
    <p>Last added: {{ cart() }}</p>
  `,
})
export class Shop {
  cart = signal('');
}
```

`$event` is whatever the child sent. Use `model()` in place of `input()` when both sides may change the value.

## 6. Services: Shared Code

<div className="lead">

A **service** is a class that many components share. You ask for it with `inject()`, and Angular hands everyone the same one.

</div>

It's a good place for things like the logged-in user, or everything that talks to the server. Asking instead of using `new` is called **dependency injection**, and it works like a kitchen, where a cook asks for a knife and gets the shared one instead of making one.

```ts
import { Component, inject, Service, signal } from '@angular/core';

@Service()
export class Session {
  userName = signal('Guest');
}

@Component({
  selector: 'app-header',
  template: `<p>Hi {{ session.userName() }}</p>`,
})
export class Header {
  session = inject(Session);
}
```

`@Service()` is new in version 22. Older code writes `@Injectable({ providedIn: 'root' })`, which still works and does the same job.

## 7. Loading Data

<div className="lead">

`httpResource` loads data and keeps track of loading and errors. When an input changes, it loads again by itself.

</div>

```ts
import { Component, input } from '@angular/core';
import { httpResource } from '@angular/common/http';

type User = { id: number; name: string };

@Component({
  selector: 'app-profile',
  template: `
    @if (user.hasValue()) {
      <h1>{{ user.value().name }}</h1>
    } @else if (user.error()) {
      <p>Could not load this person.</p>
    } @else {
      <p>Loading...</p>
    }
  `,
})
export class Profile {
  id = input.required<string>();
  user = httpResource<User>(() => `/api/users/${this.id()}`);
}
```

If `id` changes while a request is still running, the old request is cancelled.

### Reading or Saving?

<Choose
  caption="Reading and saving use different tools."
  rows={[
    { when: "Show data from a server", pick: "httpResource", why: "Loading and error states included" },
    { when: "Save, update or delete", pick: "HttpClient", why: "It runs once, when you ask" },
  ]}
/>

```ts
import { inject, Service } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

@Service()
export class UserApi {
  private http = inject(HttpClient);

  rename(id: number, name: string) {
    return firstValueFrom(
      this.http.patch(`/api/users/${id}`, { name }));
  }
}
```

`HttpClient` returns an **Observable**, which does nothing until something subscribes to it. `firstValueFrom` turns it into an ordinary promise.

## 8. Pages (Routing)

<div className="lead">

List your addresses in one file, and say which component belongs to each.

</div>

```ts
// app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home').then((m) => m.Home),
  },
  {
    path: 'users/:id',
    loadComponent: () =>
      import('./profile').then((m) => m.Profile),
  },
  { path: '**', redirectTo: '' },  // anything else
];
```

```html
<a routerLink="/users/7" routerLinkActive="current">Profile</a>
<router-outlet />   <!-- the current page appears here -->
```

- **`loadComponent`** downloads a page only when someone visits it.
- **To get `:id` as an input,** turn it on once in `app.config.ts`, with `provideRouter(routes, withComponentInputBinding())`.

### Guards Decide Who Gets In

```ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const mustBeLoggedIn: CanActivateFn = () =>
  localStorage.getItem('token')
    ? true
    : inject(Router).createUrlTree(['/login']);
```

Put it on a route with `canActivate: [mustBeLoggedIn]`. It only hides the page, so the server must still check every request.

## 9. Forms

<div className="lead">

You keep a signal with the values, and `form()` adds the rules.

</div>

```ts
import { Component, signal } from '@angular/core';
import {
  email, form, FormField, FormRoot, required,
} from '@angular/forms/signals';

@Component({
  selector: 'app-sign-up',
  imports: [FormField, FormRoot],
  template: `
    <form [formRoot]="signUp">
      <label>
        Email <input type="email" [formField]="signUp.email" />
      </label>

      @if (signUp.email().touched()) {
        @for (e of signUp.email().errors(); track e.kind) {
          <p>{{ e.message }}</p>
        }
      }

      <button [disabled]="signUp().submitting()">Join</button>
    </form>
  `,
})
export class SignUp {
  values = signal({ email: '' });

  signUp = form(
    this.values,
    (path) => {
      required(path.email, { message: 'An email is needed.' });
      email(path.email, { message: 'Is that an email?' });
    },
    {
      submission: {
        action: async () => console.log(this.values()),
      },
    },
  );
}
```

- **The action** runs only when every rule passes.
- **`touched`** means the person has visited the box, so errors don't show too early.

These are **signal forms**, ready for real use since version 22. In older code you'll see **reactive forms** (`FormGroup`, `FormControl`) and **template-driven forms** (`[(ngModel)]`). Both still work.

## 10. Reading Older Code

<div className="lead">

Most of the old ways still work, and each one has a shorter version now.

</div>

<div className="stack">

| Old | Now |
|---|---|
| `*ngIf`, `*ngFor` | `@if`, `@for` |
| `@NgModule` | `imports` on each component |
| `@Input()`, `@Output()` | `input()`, `output()` |
| `constructor(private api: Api)` | `api = inject(Api)` |
| zone.js guessing when to update | Signals saying what changed |
| `count$` with the `async` pipe | A signal, read with `count()` |

</div>

To update an app, go up one major version at a time. Angular rewrites much of the old code for you:

```bash
npx ng update        # lists what can be updated
npx ng update @angular/core@<version> @angular/cli@<version>
```

## Coming From React?

<div className="lead">

The ideas are the same, with different names. The big difference is that a React component runs again on every change, while an Angular class runs once and only the template updates.

</div>

| React | Angular |
|---|---|
| `useState` | `signal` |
| `useMemo` | `computed` |
| `useEffect` | `effect` |
| Props | `input()` |
| A function passed as a prop | `output()` |
| Context | A service |
| `key` | `track` |

There's more in [React](./react.md) and [Frontend Frameworks Compared](./frontend-frameworks-comparison.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you read a signal, and how do you change it?", answer: "Read it by calling it: count(). Change it with count.set(5), or count.update((c) => c + 1)." },
    { ask: "What's the difference between [value] and (value)?", answer: "Square brackets send data in. Round brackets listen for an event coming out." },
    { ask: "When do you use computed instead of effect?", answer: "Whenever you can work the value out from other signals. Effects are for things outside Angular." },
    { ask: "What does dependency injection mean?", answer: "You ask for a shared object with inject(), and Angular hands it to you instead of you building it." },
    { ask: "Why does @for need track?", answer: "So Angular knows which item is which when the list changes." },
  ]}
/>

## Extra Details

<details>
<summary>Terms You May Run into</summary>

| Term | Meaning |
|---|---|
| **Standalone** | A component that needs no `NgModule`. Now the normal kind. |
| **Zoneless** | Without zone.js, an older helper that watched for changes. New projects don't include it. |
| **OnPush** | Only check a component when its inputs or signals change. The default since version 22. |
| **RxJS** | A library for streams of events. Handy for search-as-you-type; optional for most other things. |
| **Pipe** | Formats a value in a template: `{{ price() \| currency }}` |
| **Directive** | Adds behaviour to an existing tag, such as `routerLink` |

</details>

**Go deeper:** [angular.dev](https://angular.dev) has the official tutorial, which runs in the browser.
