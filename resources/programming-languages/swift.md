---
title: Swift Quick Reference
sidebar_label: Swift
description: "A Swift refresher in plain words: optionals, structs and classes, closures, errors, async code and your first SwiftUI screen."
tags: [swift, ios, apple, swiftui, cheatsheet]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Swift is Apple's language for iPhone, iPad, Mac, Apple Watch and Vision Pro apps. Its big idea is making you deal with **"what if there's nothing here?"** before the app can crash. If you know TypeScript, much of it will look familiar.

## If You Only Remember Five Things

1. **`let` can't change, `var` can.** Use `let` unless you need to change it.
2. **A `?` means "might be empty"** (`nil`). You have to open the box before using it.
3. **Avoid `!`.** It opens the box without looking, and crashes if it's empty.
4. **Structs are copied, classes are shared.** Start with a struct.
5. **SwiftUI redraws the screen for you** when a `@State` value changes.

:::note Running Swift
Swift itself runs on **Windows** (`winget install Swift.Toolchain`) and **Linux**, or online at [swiftfiddle.com](https://swiftfiddle.com). Building iPhone or Mac apps needs **Xcode**, which only runs on a Mac.
:::

## 1. The Basics

```swift
let name = "Sam"          // can't change
var count = 0             // can change
let pi: Double = 3.14     // say the type yourself
count += 1

print("Hello, \(name)! Count is \(count)")  // put values inside text

let multiline = """
    Multi-line
    string
    """
```

| Type | Example |
| --- | --- |
| `Int`, `Double`, `Float` | `42`, `3.14` |
| `Bool` | `true` |
| `String`, `Character` | `"hi"`, `"a"` |
| `Array<T>` / `[T]` | `[1, 2, 3]` |
| `Dictionary<K, V>` / `[K: V]` | `["a": 1]` |
| `Set<T>` | `Set([1, 2])` |
| Tuple | `(200, "OK")` |

**Swift never converts number types for you.** Write `Double(count) * pi`, not `count * pi`.

## 2. Optionals: A Box That Might Be Empty

`String?` is a box that holds either some text or `nil` (nothing). You can't use what's inside until you open it.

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

if let email {                     // only runs if there's something inside
    print(email)
}

func send(to email: String?) {
    guard let email else { return } // leave early if it's missing
    print("Sending to \(email)")    // from here on, it's a normal String
}

let shown = email ?? "none"        // a fallback
let length = email?.count          // a number, or nil
let forced = email!                // crashes if it's empty: avoid
```

## 3. Decisions and Loops

```swift
if count > 10 { print("big") } else if count > 0 { print("small") } else { print("zero") }

for i in 0..<3 { print(i) }        // 0, 1, 2 (use 0...3 to include 3)
for (index, item) in ["a", "b"].enumerated() { print(index, item) }

while count < 5 { count += 1 }

switch count {                     // must cover every case, and needs no break
case 0: print("zero")
case 1...9: print("single digit")
case let n where n % 2 == 0: print("even \(n)")
default: print("other")
}
```

## 4. Groups of Things

```swift
var nums = [3, 1, 2]
nums.append(4)
nums.sort()                        // changes nums itself
let doubled = nums.map { $0 * 2 }     // $0 is "each item"
let evens = nums.filter { $0 % 2 == 0 }
let sum = nums.reduce(0, +)
let first = nums.first             // might be empty, so it's Int?

var ages = ["Sam": 20]
ages["Lee"] = 22
let samAge = ages["Sam"] ?? 0      // a lookup might find nothing

for (name, age) in ages { print(name, age) }
```

## 5. Functions and Closures

Inputs have **labels**, so a call reads like a sentence: `greet("Sam", from: "Ottawa")`. A **closure** is a function with no name, like an arrow function in JavaScript.

```swift
func greet(_ name: String, from city: String = "Cairo") -> String {
    "Hi \(name) from \(city)"      // one line, so no need for return
}
greet("Sam")                       // the _ means "no label here"
greet("Sam", from: "Ottawa")       // "from" is the label

// Closures
let square = { (x: Int) -> Int in x * x }
let sorted = ["b", "a"].sorted { $0 < $1 }   // $0 and $1 are the two items

// inout lets a function change your variable
func bump(_ n: inout Int) { n += 1 }
bump(&count)
```

## 6. Struct or Class?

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

    var length: Double { (x * x + y * y).squareRoot() }   // worked out each time you ask

    mutating func moveRight(by dx: Double) { x += dx }    // mutating: it changes the struct
}

var a = Point(x: 3, y: 4)
var b = a          // b is a copy
b.x = 10           // a.x is still 3

class Animal {                     // a class needs its own init
    let name: String
    init(name: String) { self.name = name }
    func speak() -> String { "..." }
}

class Dog: Animal {
    override func speak() -> String { "Woof" }
}
```

## 7. Enums: A Fixed List of Choices

Each choice can carry its own data, which is handy for "it worked" or "it failed".

```swift
enum Direction { case north, south, east, west }

enum FetchResult {                  // each case carries something
    case success(data: String)
    case failure(code: Int)
}

let r = FetchResult.success(data: "ok")
switch r {
case .success(let data): print(data)
case .failure(let code): print("Error \(code)")
}

enum Planet: Int, CaseIterable { case mercury = 1, venus, earth }
Planet.earth.rawValue               // 3
Planet.allCases.count               // 3
```

## 8. Protocols and Extensions

A **protocol** is a promise: "I have these things". Other languages call it an interface. An **extension** adds to a type that already exists, even Swift's own.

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

func show(_ item: some Describable) { print(item.description) }   // anything that keeps the promise
```

| Built-in promise | Lets you |
| --- | --- |
| `Equatable` | Compare with `==` |
| `Comparable` | Compare with `<`, and sort |
| `Hashable` | Put it in a set, or use it as a dictionary key |
| `Codable` | Turn it into JSON and back |
| `Identifiable` | Use it in a SwiftUI list (it has an `id`) |

## 9. When Things Go Wrong

A function that can fail says `throws`. You call it with `try`, inside `do` and `catch`.

```swift
enum LoginError: Error { case badPassword, noAccount }

func login(_ password: String) throws -> String {
    guard password == "secret" else { throw LoginError.badPassword }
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

let maybe = try? login("guess")     // nil if it fails
```

## 10. Waiting for Things

`async` marks a function that takes time, such as a download. `await` pauses there without freezing the app.

```swift
struct Post: Codable { let id: Int; let title: String }

func fetchPosts() async throws -> [Post] {
    let url = URL(string: "https://jsonplaceholder.typicode.com/posts")!
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode([Post].self, from: data)
}

Task {
    let posts = try await fetchPosts()
    print(posts.count)
}

// Two at the same time, inside an async function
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

You describe what the screen should look like for the current values. When a value changes, SwiftUI redraws. React works the same way.

<Flow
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

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "What does String? mean?", answer: "It holds some text, or nil (nothing)." },
    { ask: "Why avoid the ! in email! ?", answer: "It crashes the app if the value is nil." },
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
