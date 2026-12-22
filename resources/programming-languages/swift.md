---
title: Swift Quick Reference
sidebar_label: Swift
description: A Swift cheatsheet covering variables, optionals, collections, structs vs. classes, protocols, closures, errors, async/await and SwiftUI basics.
tags: [swift, ios, apple, swiftui, cheatsheet]
---

Swift is Apple's language for iOS, macOS, watchOS and visionOS apps. It is fast, type-safe and built around **optionals** (values that might be missing) and **value types** (structs). The syntax will feel familiar if you know TypeScript or Kotlin.

:::note Running Swift
The language itself runs on **Windows** (`winget install Swift.Toolchain`) and **Linux**, and you can try it online at [swiftfiddle.com](https://swiftfiddle.com). Building and shipping iOS or macOS apps needs **Xcode**, which only runs on a Mac.
:::

## Basics

```swift
let name = "Abdul"        // constant (prefer let)
var count = 0             // variable
let pi: Double = 3.14     // explicit type
count += 1

print("Hello, \(name)! Count is \(count)")  // string interpolation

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

Swift never converts types for you: `Double(count) * pi`, not `count * pi`.

## Optionals

A `?` type can hold a value or `nil`. You have to unwrap it before use.

```swift
var email: String? = nil

if let email {                     // unwrap if present
    print(email)
}

func send(to email: String?) {
    guard let email else { return } // exit early if missing
    print("Sending to \(email)")    // email is a plain String from here on
}

let shown = email ?? "none"        // default value
let length = email?.count          // optional chaining, gives Int?
let forced = email!                // crashes if nil, avoid
```

## Control Flow

```swift
if count > 10 { print("big") } else if count > 0 { print("small") } else { print("zero") }

for i in 0..<3 { print(i) }        // 0, 1, 2 (use 0...3 to include 3)
for (index, item) in ["a", "b"].enumerated() { print(index, item) }

while count < 5 { count += 1 }

switch count {                     // must cover every case, no fallthrough
case 0: print("zero")
case 1...9: print("single digit")
case let n where n % 2 == 0: print("even \(n)")
default: print("other")
}
```

## Collections

```swift
var nums = [3, 1, 2]
nums.append(4)
nums.sort()                        // in place
let doubled = nums.map { $0 * 2 }
let evens = nums.filter { $0 % 2 == 0 }
let sum = nums.reduce(0, +)
let first = nums.first             // Int? (optional)

var ages = ["Sam": 20]
ages["Lee"] = 22
let samAge = ages["Sam"] ?? 0      // lookups return optionals

for (name, age) in ages { print(name, age) }
```

## Functions and Closures

```swift
func greet(_ name: String, from city: String = "Toronto") -> String {
    "Hi \(name) from \(city)"      // single expression, implicit return
}
greet("Sam")                       // _ means no label at the call site
greet("Sam", from: "Ottawa")       // "from" is the argument label

// Closures
let square = { (x: Int) -> Int in x * x }
let sorted = ["b", "a"].sorted { $0 < $1 }   // trailing closure, $0 shorthand

// inout lets a function change the caller's variable
func bump(_ n: inout Int) { n += 1 }
bump(&count)
```

## Structs vs. Classes

| | `struct` | `class` |
| --- | --- | --- |
| Type | **Value**: copied on assignment | **Reference**: shared |
| Inheritance | No | Yes |
| Init | Free memberwise init | Write your own |
| Changing properties | Methods need `mutating` | Allowed |
| Default choice | **Yes**, use first | When you need shared identity or inheritance |

```swift
struct Point {
    var x: Double
    var y: Double

    var length: Double { (x * x + y * y).squareRoot() }   // computed property

    mutating func moveRight(by dx: Double) { x += dx }
}

var a = Point(x: 3, y: 4)
var b = a          // copy
b.x = 10           // a.x is still 3

class Animal {
    let name: String
    init(name: String) { self.name = name }
    func speak() -> String { "..." }
}

class Dog: Animal {
    override func speak() -> String { "Woof" }
}
```

## Enums

```swift
enum Direction { case north, south, east, west }

enum FetchResult {                  // associated values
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

## Protocols and Extensions

Protocols are like interfaces. Extensions add methods to any type, even built-in ones.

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

func show(_ item: some Describable) { print(item.description) }   // generic shorthand
```

Common built-in protocols: `Equatable` (`==`), `Hashable` (use in sets and dictionary keys), `Comparable` (`<`), `Codable` (JSON encode/decode), `Identifiable` (has an `id`, used by SwiftUI lists).

## Error Handling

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

let maybe = try? login("guess")     // nil on error
```

## Async/Await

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

// Run two requests at the same time
async let a = fetchPosts()
async let b = fetchPosts()
let both = try await (a, b)
```

- `actor` is a class-like type that protects its state from data races.
- `@MainActor` marks code that must run on the main (UI) thread.
- Swift 6 checks for data races at compile time, so expect warnings about `Sendable` when you share values between tasks.

## SwiftUI Basics

SwiftUI is Apple's declarative UI framework, similar in spirit to React: the UI is a function of state.

```swift
import SwiftUI

struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack(spacing: 12) {
            Text("Count: \(count)")
                .font(.title)
            Button("Add one") { count += 1 }
                .buttonStyle(.borderedProminent)
        }
        .padding()
    }
}
```

| SwiftUI | React equivalent |
| --- | --- |
| `struct ... : View` with `body` | Function component |
| `@State` | `useState` |
| `@Binding` | Passing state and setter to a child |
| `@Observable` class | Shared store or context |
| `VStack` / `HStack` / `ZStack` | Flex column / row / stacked layers |
| `List` / `ForEach` | `array.map` to render a list |
| Modifiers (`.padding()`) | Styles or props |

:::tip Related
See [React Native](../frameworks-libraries/react-native.md) to build iOS apps with JavaScript instead, and [TypeScript](../web-fundamentals/typescript-quick-reference.md) for a similar type system.
:::

### Learn More

- [The Swift Programming Language](https://docs.swift.org/swift-book/) (official book)
- [Swift on Windows and Linux](https://www.swift.org/install/)
- [Apple's SwiftUI tutorials](https://developer.apple.com/tutorials/swiftui)
- [Hacking with Swift: 100 Days of SwiftUI](https://www.hackingwithswift.com/100/swiftui) (free course)
