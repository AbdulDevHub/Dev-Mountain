---
title: Swift Quick Reference
sidebar_label: Swift
description: "A Swift refresher in plain words: optionals, structs and classes, closures, errors, async code and your first SwiftUI screen."
tags: [swift, ios, apple, swiftui, cheatsheet]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Swift is Apple's language for iPhone, iPad, Mac, Apple Watch and Vision Pro apps. Its big idea is making you deal with **"what if there's nothing here?"** before the app can crash. If you know TypeScript, much of it will look familiar.

Here for the app part? Go to [SwiftUI](#11-swiftui-building-a-screen).

## If You Only Remember Five Things

1. **`let` can't change, and `var` can.** Use `let` unless you need to change it.
2. **A `?` means "might be empty"** (`nil`), so you have to open the box before using it.
3. **Avoid `!`,** which opens the box without looking and crashes if it's empty.
4. **Structs are copied, and classes are shared.** Start with a struct.
5. **SwiftUI redraws the screen for you** when a `@State` value changes.

:::note Running Swift
Swift itself runs on **Windows** (`winget install Swift.Toolchain`) and **Linux**, or online at [swiftfiddle.com](https://swiftfiddle.com). Building iPhone or Mac apps needs **Xcode**, which only runs on a Mac.
:::

## 1. The Basics

<div className="lead">

Use `let` for something that stays the same and `var` for something that changes. Swift usually works out the type for you.

</div>

```swift
let name = "Sam"         // can't change
var count = 0            // can change
let pi: Double = 3.14    // say the type yourself
count += 1

print("Hello, \(name)! Count is \(count)") // values inside

let multiline = """
    Multi-line
    string
    """
```

<div className="stack">

| Type | Example |
| --- | --- |
| `Int`, `Double`, `Float` | `42`, `3.14` |
| `Bool` | `true` |
| `String`, `Character` | `"hi"`, `"a"` |
| `Array<T>` / `[T]` | `[1, 2, 3]` |
| `Dictionary<K, V>` / `[K: V]` | `["a": 1]` |
| `Set<T>` | `Set([1, 2])` |
| Tuple | `(200, "OK")` |

</div>

**Swift never converts number types for you,** so write `Double(count) * pi`, not `count * pi`.

## 2. Optionals: A Box That Might Be Empty

<div className="lead">

`String?` is a box that holds either some text or `nil` (nothing). You can't use what's inside until you open it.

</div>

<Choose
  caption="Four safe ways to open the box."
  rows={[
    { when: "Do something only if it's there", pick: "if let" },
    { when: "Leave the function early if it's missing", pick: "guard let" },
    { when: "Use a fallback", pick: "??", why: "email ?? \"none\"" },
    { when: "Ask it something, if it's there", pick: "?.", why: "email?.count" },
  ]}
/>

```swift
var email: String? = nil

if let email {               // only if something's inside
    print(email)
}

func send(to email: String?) {
    guard let email else { return } // leave early if missing
    print("Sending to \(email)")  // now a normal String
}

let shown = email ?? "none"  // a fallback
let length = email?.count    // a number, or nil
let forced = email!          // crashes if it's empty: avoid
```

## 3. Decisions and Loops

<div className="lead">

These work like in most languages, without brackets around the question. A `switch` has to cover every case.

</div>

```swift
if count > 10 {
    print("big")
} else if count > 0 {
    print("small")
} else {
    print("zero")
}

switch count {                     // no break needed
case 0: print("zero")
case 1...9: print("single digit")
case let n where n % 2 == 0: print("even \(n)")
default: print("other")
}
```

<div className="stack">

| You want to | Write |
|---|---|
| Count 0, 1, 2 | `for i in 0..<3 { print(i) }` |
| Count 0, 1, 2, 3 | `for i in 0...3 { print(i) }` |
| Go through a list | `for item in items { print(item) }` |
| Get the position too | `for (i, item) in items.enumerated() { }` |
| Repeat while something is true | `while count < 5 { count += 1 }` |

</div>

## 4. Groups of Things

<div className="lead">

An array keeps things in order, a dictionary looks things up by name, and a set holds no repeats.

</div>

With `var nums = [3, 1, 2]`, where `$0` means "each item":

<div className="stack">

| You want to | Write | You get |
|---|---|---|
| Change each one | `nums.map { $0 * 2 }` | `[6, 2, 4]` |
| Keep some | `nums.filter { $0 > 1 }` | `[3, 2]` |
| Add them up | `nums.reduce(0, +)` | `6` |
| Get a sorted copy | `nums.sorted()` | `[1, 2, 3]` |
| Get the first one | `nums.first` | `3`, or `nil` if the list is empty |
| Add one to the end | `nums.append(4)` | Changes `nums` itself |
| Sort the list itself | `nums.sort()` | Changes `nums` itself |

</div>

Looking something up in a dictionary might find nothing, so you get an optional and need a fallback:

```swift
var ages = ["Sam": 20]
ages["Lee"] = 22
let samAge = ages["Sam"] ?? 0

for (name, age) in ages { print(name, age) }
```

## 5. Functions and Closures

<div className="lead">

Inputs have **labels**, so a call reads like a sentence: `greet("Sam", from: "Ottawa")`.

</div>

```swift
func greet(_ name: String, from city: String = "Cairo")
    -> String {
    "Hi \(name) from \(city)"  // one line, so no return
}
greet("Sam")                  // the _ means "no label here"
greet("Sam", from: "Ottawa")  // "from" is the label
```

A **closure** is a function with no name, like an arrow function in JavaScript. `$0` and `$1` stand for its first and second input:

```swift
let square = { (x: Int) -> Int in x * x }
let sorted = ["b", "a"].sorted { $0 < $1 }   // ["a", "b"]
```

<details>
<summary>Inout: Let a Function Change Your Variable</summary>

```swift
func bump(_ n: inout Int) { n += 1 }
bump(&count)
```

</details>

## 6. Struct or Class?

<div className="lead">

A struct is copied when you pass it on, and a class is shared. Start with a struct.

</div>

<Compare
  caption="Change your copy of a struct, and nobody else notices. Change a class, and everyone does."
  items={[
    { level: "good", title: "struct", text: "Like sending a photo.\nEach person has their own copy.", note: "Your first choice" },
    { level: "ok", title: "class", text: "Like sharing a document.\nEveryone sees the same one.", note: "For shared things, or when you need inheritance" },
  ]}
/>

```swift
struct Point {
    var x: Double
    var y: Double

    // worked out each time you ask
    var length: Double { (x * x + y * y).squareRoot() }

    // mutating, because it changes the struct
    mutating func moveRight(by dx: Double) { x += dx }
}

var a = Point(x: 3, y: 4)
var b = a          // b is a copy
b.x = 10           // a.x is still 3
```

A struct gets its `init` for free, while a class needs you to write one. Only classes can build on another class:

```swift
class Animal {
    let name: String
    init(name: String) { self.name = name }
    func speak() -> String { "..." }
}

class Dog: Animal {
    override func speak() -> String { "Woof" }
}
```

## 7. Enums: A Fixed List of Choices

<div className="lead">

Use an enum when something is one of a few choices. Each choice can carry its own data, which is handy for "it worked" or "it failed".

</div>

```swift
enum Direction { case north, south, east, west }

enum FetchResult {  // each case carries something
    case success(data: String)
    case failure(code: Int)
}

let r = FetchResult.success(data: "ok")
switch r {
case .success(let data): print(data)
case .failure(let code): print("Error \(code)")
}
```

<details>
<summary>Number the Choices, or List Them All</summary>

```swift
enum Planet: Int, CaseIterable { case mercury = 1, venus, earth }
Planet.earth.rawValue  // 3
Planet.allCases.count  // 3
```

</details>

## 8. Protocols and Extensions

<div className="lead">

A **protocol** is a promise that a type has certain things, which other languages call an interface. An **extension** adds to a type that already exists, even one of Swift's own.

</div>

```swift
protocol Describable {
    var description: String { get }
}

struct User: Describable, Equatable, Codable {
    let name: String
    var description: String { "User \(name)" }
}

extension Int {
    var isEven: Bool { self % 2 == 0 }
}
4.isEven            // true

// takes anything that keeps the promise
func show(_ item: some Describable) { print(item.description) }
```

| Built-in promise | Lets you |
| --- | --- |
| `Equatable` | Compare with `==` |
| `Comparable` | Compare with `<`, and sort |
| `Hashable` | Put it in a set, or use it as a dictionary key |
| `Codable` | Turn it into JSON and back |
| `Identifiable` | Use it in a SwiftUI list (it has an `id`) |

## 9. When Things Go Wrong

<div className="lead">

A function that can fail says `throws`. You call it with `try`, inside `do` and `catch`.

</div>

```swift
enum LoginError: Error { case badPassword, noAccount }

func login(_ password: String) throws -> String {
    guard password == "secret" else {
        throw LoginError.badPassword
    }
    return "token"
}

do {
    let token = try login("guess")
    print(token)
} catch LoginError.badPassword {
    print("Wrong password")
} catch {
    print("Other error: \(error)")
}
```

**Don't care why it failed?** `try? login("guess")` gives you `nil` instead of an error.

## 10. Waiting for Things

<div className="lead">

`async` marks a function that takes time, such as a download. `await` pauses there without freezing the app.

</div>

```swift
struct Post: Codable { let id: Int; let title: String }

let address = "https://jsonplaceholder.typicode.com/posts"

func fetchPosts() async throws -> [Post] {
    guard let url = URL(string: address) else { return [] }
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode([Post].self, from: data)
}

Task {
    let posts = try await fetchPosts()
    print(posts.count)
}
```

**Two at the same time?** With `async let`, both start right away, and `await` waits until both are done:

```swift
func fetchTwice() async throws -> ([Post], [Post]) {
    async let a = fetchPosts()
    async let b = fetchPosts()
    return try await (a, b)
}
```

<details>
<summary>actor, @MainActor and Sendable</summary>

Two tasks changing the same thing at once is called a **data race**. Swift 6 looks for these before your app runs.

- **`actor`:** like a class, but only one task can touch its data at a time.
- **`@MainActor`:** this code must run on the main thread, where the screen is drawn.
- **`Sendable`:** safe to pass between tasks. Swift complains when something isn't.

</details>

## 11. SwiftUI: Building a Screen

<div className="lead">

You describe what the screen should look like for the current values, and SwiftUI redraws it when a value changes. React works the same way.

</div>

<Flow
  play
  caption="You never update the text yourself."
  loop="Tap again"
  steps={[
    { title: "Tap the button" },
    { title: "count changes", note: "It's marked @State" },
    { title: "SwiftUI redraws", note: "The text shows the new number" },
  ]}
/>

```swift
import SwiftUI

struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 12) {
            Text("Count: \(count)")
                .font(.title)
            Button("Add One") { count += 1 }
                .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}
```

| SwiftUI | In React |
| --- | --- |
| A `struct` with a `body` | A component |
| `@State` | `useState` |
| `@Binding` | Passing a value and its setter to a child |
| `@Observable` class | A shared store or context |
| `VStack`, `HStack`, `ZStack` | Stacked down, across, or on top of each other |
| `List`, `ForEach` | `array.map` |
| `.padding()` and other modifiers | Styles |

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What does String? mean?", answer: "It holds some text, or nil (nothing)." },
    { ask: "Why avoid the ! in email! ?", answer: "It crashes the app if the value is nil. Use if let, guard let or ?? instead." },
    { ask: "What's the difference between a struct and a class?", answer: "A struct is copied when you pass it on. A class is shared, so everyone sees the changes." },
    { ask: "What does guard let do?", answer: "Opens an optional, and leaves the function early if it's empty." },
    { ask: "In SwiftUI, how does the screen know to update?", answer: "A @State value changed, so SwiftUI redraws whatever uses it." },
  ]}
/>

## Learn More

- [The Swift Programming Language](https://docs.swift.org/swift-book/) (official book)
- [Swift on Windows and Linux](https://www.swift.org/install/)
- [Apple's SwiftUI tutorials](https://developer.apple.com/tutorials/swiftui)
- [Hacking with Swift: 100 Days of SwiftUI](https://www.hackingwithswift.com/100/swiftui) (free course)

**Building iPhone apps without a Mac or Swift?** See [React Native](../frameworks-libraries/react-native.md). For a similar way of thinking about types, see [TypeScript](../web-fundamentals/typescript-quick-reference.md).
