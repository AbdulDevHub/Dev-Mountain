---
id: design-patterns
title: Design Patterns
sidebar_label: Design Patterns
sidebar_position: 1
description: The design patterns worth knowing, each as an everyday comparison and a picture, with TypeScript examples and when to use them.
tags: [software-design, oop, architecture, reference]
---

import { Flow, Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

A **design pattern** is a well-known answer to a problem that keeps coming up in code. It isn't something to copy and paste. It's more like a chess move with a name: once you know it, you spot when it fits.

## If You Only Remember Four Things

1. **Spotting the problem matters more** than memorizing the code.
2. **Don't start with a pattern.** Write the simple version, and use one when the same mess appears twice.
3. **You already use them.** `.addEventListener()` is one.
4. **Five are worth knowing well:** Strategy, Observer, Decorator, Factory and Adapter.

## 1. Which One Fits?

<Choose
  caption="Find the sentence that sounds like your problem."
  rows={[
    { when: "A big if/else picks between ways of doing one thing", pick: "Strategy" },
    { when: "When this changes, several other things need to know", pick: "Observer" },
    { when: "I want to add extras to something, in any mix", pick: "Decorator" },
    { when: "Which kind of object to make depends on a setting", pick: "Factory" },
    { when: "Two pieces of code don't fit together", pick: "Adapter" },
    { when: "Making this object takes 8 optional settings", pick: "Builder" },
    { when: "This is complicated, and people only need the simple part", pick: "Facade" },
    { when: "Something should happen before you reach the real object", pick: "Proxy" },
    { when: "I need undo, or a list of jobs", pick: "Command" },
    { when: "There must only ever be one of these", pick: "Singleton", why: "Be careful with it" },
  ]}
/>

They come in three families: **creational** (making objects), **structural** (fitting them together) and **behavioral** (how they work together).

## 2. The Five to Know Well

### Strategy

**Like choosing drive, bus or bike in a maps app.** Same trip, and you can swap the method.

<Compare
  caption="Adding a new discount no longer means editing the checkout."
  items={[
    { title: "Without", text: "if (type === \"none\") ...\nelse if (type === \"percent\") ...\nelse if (type === \"student\") ...", note: "Grows forever", level: "bad" },
    { title: "With", text: "cart = new Cart(new PercentageDiscount(10))\ncart.checkout(100)", note: "Each discount is its own small piece", level: "good" },
  ]}
/>

<details>
<summary>The code (TypeScript)</summary>

```ts
interface DiscountStrategy {
  apply(price: number): number;
}

class NoDiscount implements DiscountStrategy {
  apply(price: number) { return price; }
}

class PercentageDiscount implements DiscountStrategy {
  constructor(private percent: number) {}
  apply(price: number) { return price * (1 - this.percent / 100); }
}

class Cart {
  constructor(private strategy: DiscountStrategy) {}
  checkout(price: number) { return this.strategy.apply(price); }
}

new Cart(new PercentageDiscount(10)).checkout(100); // 90
```

</details>

### Observer

**Like subscribing to a channel.** The channel posts once, and every subscriber hears about it. It doesn't need to know who they are.

<Flow
  caption="To add another reaction, add another subscriber. The sign-up code doesn't change."
  steps={[
    { title: "User signs up", note: "Announced once" },
    { title: "Event", note: "\"user created\"" },
    { title: "Subscribers react", note: "One sends a welcome email, one writes a log" },
  ]}
/>

**You've used it:** `.addEventListener()`, `.on()`, `.subscribe()`.

<details>
<summary>The code (TypeScript)</summary>

```ts
type Listener<T> = (data: T) => void;

class EventEmitter<T> {
  private listeners: Listener<T>[] = [];

  subscribe(listener: Listener<T>) {
    this.listeners.push(listener);
    return () => { this.listeners = this.listeners.filter(l => l !== listener); };
  }

  emit(data: T) {
    this.listeners.forEach(listener => listener(data));
  }
}

const onUserCreated = new EventEmitter<{ id: string }>();
onUserCreated.subscribe(user => console.log(`Send welcome email to ${user.id}`));
onUserCreated.subscribe(user => console.log(`Log signup for ${user.id}`));

onUserCreated.emit({ id: "u_123" });
```

</details>

### Decorator

**Like coffee with extras.** Start with plain coffee, wrap it in milk, wrap that in sugar. Each layer adds a little, and you don't need a separate "coffee with milk and sugar" class.

<Flow
  caption="Each wrapper adds its own part and passes the rest along."
  steps={[
    { value: "$2.00", title: "Coffee" },
    { value: "$2.50", title: "+ Milk" },
    { value: "$2.70", title: "+ Sugar" },
  ]}
/>

**You've used it:** middleware in Express is a close relative.

<details>
<summary>The code (TypeScript)</summary>

```ts
interface Coffee {
  cost(): number;
  description(): string;
}

class SimpleCoffee implements Coffee {
  cost() { return 2; }
  description() { return "Coffee"; }
}

abstract class CoffeeDecorator implements Coffee {
  constructor(protected wrapped: Coffee) {}
  cost(): number { return this.wrapped.cost(); }
  description(): string { return this.wrapped.description(); }
}

class MilkDecorator extends CoffeeDecorator {
  cost() { return super.cost() + 0.5; }
  description() { return super.description() + " + Milk"; }
}

class SugarDecorator extends CoffeeDecorator {
  cost() { return super.cost() + 0.2; }
  description() { return super.description() + " + Sugar"; }
}

const order = new SugarDecorator(new MilkDecorator(new SimpleCoffee()));
console.log(order.description(), order.cost()); // "Coffee + Milk + Sugar", 2.7
```

</details>

### Factory Method

**Like asking a delivery company to send a parcel.** You say "deliver this", and they decide between a truck and a ship. The choice is made in **one place**.

**Skip it** if you only ever make one kind of object.

<details>
<summary>The code (TypeScript)</summary>

```ts
interface Notification {
  send(message: string): void;
}

class EmailNotification implements Notification {
  send(message: string) { console.log(`Email: ${message}`); }
}

class SmsNotification implements Notification {
  send(message: string) { console.log(`SMS: ${message}`); }
}

abstract class NotifierCreator {
  abstract createNotification(): Notification;

  notify(message: string) {
    const notification = this.createNotification();
    notification.send(message);
  }
}

class EmailNotifier extends NotifierCreator {
  createNotification(): Notification { return new EmailNotification(); }
}
```

</details>

### Adapter

**A travel plug.** It doesn't change the wall or your laptop. It sits between them and translates.

<Flow
  caption="Your app speaks dollars. The old payment system speaks cents."
  steps={[
    { title: "Your app", note: "pay(12.50)" },
    { title: "Adapter", note: "Turns dollars into cents" },
    { title: "Old system", note: "makePayment(1250)" },
  ]}
/>

<details>
<summary>The code (TypeScript)</summary>

```ts
// Third-party class you can't change
class LegacyPaymentGateway {
  makePayment(amountInCents: number) { /* ... */ }
}

// Interface your app expects
interface PaymentProcessor {
  pay(amountInDollars: number): void;
}

class PaymentGatewayAdapter implements PaymentProcessor {
  constructor(private legacyGateway: LegacyPaymentGateway) {}

  pay(amountInDollars: number) {
    this.legacyGateway.makePayment(Math.round(amountInDollars * 100));
  }
}
```

</details>

## 3. Five More You'll Meet

### Builder

**Like ordering a sandwich step by step.** Each call adds one thing, and `.build()` hands it over. Good when there are many optional parts.

<details>
<summary>The code (TypeScript)</summary>

```ts
class HttpRequestBuilder {
  private url = "";
  private method = "GET";
  private headers: Record<string, string> = {};
  private body?: string;

  setUrl(url: string) { this.url = url; return this; }
  setMethod(method: string) { this.method = method; return this; }
  addHeader(key: string, value: string) { this.headers[key] = value; return this; }
  setBody(body: string) { this.body = body; return this; }

  build() {
    return { url: this.url, method: this.method, headers: this.headers, body: this.body };
  }
}

const request = new HttpRequestBuilder()
  .setUrl("/api/users")
  .setMethod("POST")
  .addHeader("Content-Type", "application/json")
  .setBody(JSON.stringify({ name: "Alex" }))
  .build();
```

</details>

### Facade

**One button that hides the complicated machine.** `convert("input.mov")` runs four steps you never see.

<details>
<summary>The code (TypeScript)</summary>

```ts
class AudioEncoder { encode() { /* ... */ } }
class VideoEncoder { encode() { /* ... */ } }
class SubtitleMerger { merge() { /* ... */ } }
class FileCompressor { compress() { /* ... */ } }

// Facade
class VideoConverter {
  convert(inputFile: string) {
    const audio = new AudioEncoder();
    const video = new VideoEncoder();
    const subs = new SubtitleMerger();
    const compressor = new FileCompressor();

    audio.encode();
    video.encode();
    subs.merge();
    compressor.compress();

    return "output.mp4";
  }
}

// Caller just does this:
new VideoConverter().convert("input.mov");
```

</details>

### Proxy

**A receptionist.** You talk to them, and they decide whether to let you through, answer from memory, or go and get the real person. Used for permission checks, caching, and loading things only when needed.

**Proxy or Decorator?** They look alike in code. A decorator *adds* something. A proxy *controls access*.

<details>
<summary>The code (TypeScript)</summary>

```ts
interface ImageLoader {
  display(): void;
}

class HighResImage implements ImageLoader {
  constructor(private path: string) {
    console.log(`Loading expensive image from ${path}...`);
  }
  display() { console.log(`Displaying ${this.path}`); }
}

class LazyImageProxy implements ImageLoader {
  private realImage?: HighResImage;
  constructor(private path: string) {}

  display() {
    if (!this.realImage) {
      this.realImage = new HighResImage(this.path); // only loads when actually needed
    }
    this.realImage.display();
  }
}
```

</details>

### Command

**A written order in a restaurant.** Once a request is written down, it can wait in line, be repeated or be cancelled. That's how undo works.

<details>
<summary>The code (TypeScript)</summary>

```ts
interface Command {
  execute(): void;
  undo(): void;
}

class AddTextCommand implements Command {
  constructor(private document: string[], private text: string) {}
  execute() { this.document.push(this.text); }
  undo() { this.document.pop(); }
}

class CommandHistory {
  private history: Command[] = [];

  run(command: Command) {
    command.execute();
    this.history.push(command);
  }

  undoLast() {
    this.history.pop()?.undo();
  }
}
```

</details>

### Singleton

**Only one exists, and everyone shares it**, such as the app's settings.

It's also the most criticized pattern. It's really a global variable, which makes testing harder and hides what depends on what. Often it's better to create one object and **pass it in** to whatever needs it, called *dependency injection*.

<details>
<summary>The code (TypeScript)</summary>

```ts
class AppConfig {
  private static instance: AppConfig;
  private constructor(public readonly env: string) {}

  static getInstance(): AppConfig {
    if (!AppConfig.instance) {
      AppConfig.instance = new AppConfig(process.env.NODE_ENV ?? "development");
    }
    return AppConfig.instance;
  }
}

const config = AppConfig.getInstance();
```

</details>

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    {
      ask: "Which pattern replaces a big if/else that picks between ways of doing one thing?",
      answer: "Strategy.",
    },
    {
      ask: "What is .addEventListener() an example of?",
      answer: "Observer. You subscribe, and you get told when something happens.",
    },
    {
      ask: "Two pieces of code don't fit together, and you can't change either. Which pattern?",
      answer: "Adapter, like a travel plug.",
    },
    {
      ask: "When should you use a pattern?",
      answer: "When the same mess shows up twice. Write the simple version first.",
    },
  ]}
/>

## Extra Details

<details>
<summary>The rest, in one line each</summary>

| Pattern | In plain words |
|---|---|
| **Abstract Factory** | Makes matching sets, such as all Windows buttons or all Mac buttons |
| **Prototype** | Makes a new object by copying an existing one |
| **Composite** | Treats one thing and a group of things the same way, like files and folders |
| **Bridge** | Splits "what it is" from "how it's done", so each can change alone |
| **Flyweight** | Shares the common parts of thousands of similar objects to save memory |
| **Chain of Responsibility** | Passes a request along until someone handles it, like support escalation |
| **Iterator** | A standard way to go through a collection. `for...of` uses it. |
| **Mediator** | Everyone talks to one middle person, like air traffic control |
| **Memento** | A saved snapshot you can go back to |
| **State** | Behaves differently depending on its state, like a traffic light |
| **Template Method** | Fixed steps, where you fill in some of them |
| **Visitor** | Adds a new operation to a set of objects without changing them |

</details>

**Go deeper:** [refactoring.guru](https://refactoring.guru/design-patterns) has pictures and examples for every one.
