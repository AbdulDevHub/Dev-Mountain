---
id: java-quick-reference
title: Java Quick Reference
sidebar_label: Java Cheat Sheet
description: "A Java refresher in plain words: the basic shape, collections, classes, streams and the mistakes that catch everyone."
tags: [java, cheatsheet, reference]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Java makes you say what type everything is, and checks it before the program runs. That's more typing than in Python, but many mistakes get caught early.

Got a result that makes no sense? Look in [Traps That Catch Everyone](#7-traps-that-catch-everyone).

<Flow
  caption="The same .class file runs on Windows, Mac and Linux."
  steps={[
    { title: "Main.java", note: "What you write" },
    { value: "javac", title: "Compile", note: "Checks for mistakes" },
    { title: "Main.class", note: "Code for the JVM" },
    { value: "java", title: "Run", note: "The JVM runs it" },
  ]}
/>

## If You Only Remember Six Things

1. **Compare text with `.equals()`, never `==`.**
2. **The file name must match the public class:** `Main` lives in `Main.java`.
3. **`List`, `Map` and `Set`** hold groups of things, and you'll use them far more than arrays.
4. **`List<int>` isn't allowed,** so use the capital version, `List<Integer>`.
5. **`static` belongs to the class,** not to one object.
6. **Length is spelled three ways:** `array.length`, `text.length()`, `list.size()`.

## 1. The Basic Shape

<div className="lead">

All code lives inside a class, and the program starts at `main`.

</div>

```java
public class Main {
    public static void main(String[] args) {  // starts here
        System.out.println("Hello, world!");
    }
}
```

### Variables

```java
int count = 10;
long big = 10_000_000_000L;    // needs the L
double price = 3.14;
boolean done = true;
char letter = 'A';             // single quotes
String name = "Ada";           // double quotes

final double PI = 3.14159;     // final: can't be changed
var words = new ArrayList<String>();  // Java works out the type
```

### Decisions and Loops

```java
if (x > 0) {
    // ...
} else if (x == 0) {
    // ...
} else {
    // ...
}

String mood = (x > 0) ? "good" : "bad";  // short if / else

switch (day) {
    case "Sat", "Sun" -> System.out.println("Rest");
    default -> System.out.println("Work");
}
```

<div className="stack">

| You want to | Write |
|---|---|
| Count from 0 to 9 | `for (int i = 0; i < 10; i++) { }` |
| Go through a list | `for (String word : words) { }` |
| Repeat while something is true | `while (count > 0) { count--; }` |
| Do it once, then maybe again | `do { count++; } while (count < 3);` |
| Stop the loop, or skip to the next round | `break;`, `continue;` |

</div>

**Older code writes `switch` with a colon,** as in `case 1:`. There, each case needs a `break;` at the end, or Java carries on into the next one.

## 2. Text

<div className="lead">

Text never changes in place, so tools like `replace` and `toUpperCase` give you a **new** String.

</div>

With `s = "Hello"`:

<div className="stack">

| You want to | Write | You get |
|---|---|---|
| Know how long it is | `s.length()` | `5` |
| Get one letter | `s.charAt(0)` | `'H'` |
| Take a piece (the end is left out) | `s.substring(1, 3)` | `"el"` |
| Find where something is | `s.indexOf("l")` | `2`, or `-1` if it isn't there |
| Look for some text | `s.contains("ell")` | `true` |
| Replace every match | `s.replace("l", "L")` | `"HeLLo"` |
| Change the capitals | `s.toUpperCase()`, `s.toLowerCase()` | `"HELLO"`, `"hello"` |
| Compare and ignore capitals | `s.equalsIgnoreCase("hello")` | `true` |
| Trim the spaces around it | `"  hi ".trim()` | `"hi"` |
| Split it into an array | `"a,b".split(",")` | `"a"` and `"b"` |
| Join a list with commas | `String.join(", ", words)` | One piece of text |
| Put values inside text | `"%s is %d".formatted("Ada", 36)` | `"Ada is 36"` |

</div>

**Adding to text in a loop?** Every `+` copies all the text so far, so use a `StringBuilder`, which can grow:

```java
StringBuilder sb = new StringBuilder();
for (String word : words) sb.append(word).append(" ");
String all = sb.toString();
```

## 3. Groups of Things

<div className="lead">

Use a `List` for things in order, a `Map` to look something up, and a `Set` when nothing should repeat.

</div>

<Choose
  caption="Name the general type, then create a specific one: List<String> names = new ArrayList<>();"
  rows={[
    { when: "Things in order", pick: "List", why: "new ArrayList<>()" },
    { when: "Look something up by name", pick: "Map", why: "new HashMap<>()" },
    { when: "No repeats", pick: "Set", why: "new HashSet<>()" },
    { when: "First in, first out", pick: "Queue", why: "new ArrayDeque<>()" },
    { when: "Last in, first out", pick: "Deque, used as a stack", why: "new ArrayDeque<>()" },
    { when: "Always take the smallest", pick: "PriorityQueue", why: "new PriorityQueue<>()" },
  ]}
/>

### Lists

<div className="stack">

| You want to | Write |
|---|---|
| Make one | `List<String> list = new ArrayList<>();` |
| Add to the end | `list.add("a")` |
| Read or replace one | `list.get(0)`, `list.set(0, "b")` |
| Remove by position, or by value | `list.remove(0)`, `list.remove("b")` |
| Check for a value | `list.contains("a")` |
| Know how many there are | `list.size()`, `list.isEmpty()` |
| Sort it | `Collections.sort(list)` |
| Make a fixed one (adding to it crashes) | `List.of("a", "b")` |

</div>

### Maps

<div className="stack">

| You want to | Write |
|---|---|
| Make one | `Map<String, Integer> ages = new HashMap<>();` |
| Add or replace a value | `ages.put("ada", 36)` |
| Look one up (`null` if it's missing) | `ages.get("ada")` |
| Look one up, with a fallback | `ages.getOrDefault("zoe", 0)` |
| Check for a key | `ages.containsKey("ada")` |
| Remove one | `ages.remove("ada")` |
| Count things: add 1, or start at 1 | `counts.merge(word, 1, Integer::sum)` |
| Make a fixed one (adding to it crashes) | `Map.of("ada", 36)` |

</div>

```java
for (Map.Entry<String, Integer> entry : ages.entrySet()) {
    System.out.println(entry.getKey() + " " + entry.getValue());
}
```

### Sets

`add` tells you if the value was new, which makes finding repeats easy:

```java
Set<String> seen = new HashSet<>();
seen.add("a");    // true: it's new
seen.add("a");    // false: it was already there
```

<details>
<summary>Queues, Stacks and Sorted Versions</summary>

```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1);
stack.peek();    // look at the top
stack.pop();     // take the top off

Queue<Integer> queue = new ArrayDeque<>();
queue.offer(1);  // join the back
queue.peek();    // look at the front
queue.poll();    // take from the front, or null if empty

PriorityQueue<Integer> smallest = new PriorityQueue<>();
PriorityQueue<Integer> biggest =
    new PriorityQueue<>(Collections.reverseOrder());

// A list for each key, made the first time it's needed
Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent("fruit", k -> new ArrayList<>())
      .add("apple");
```

| Keep things... | Set | Map |
|---|---|---|
| In any order (fastest) | `HashSet` | `HashMap` |
| In the order you added them | `LinkedHashSet` | `LinkedHashMap` |
| Sorted | `TreeSet` | `TreeMap` |

</details>

<details>
<summary>Arrays</summary>

An array has a fixed size. Printing one directly shows gibberish, so use `Arrays.toString`.

```java
int[] nums = {5, 2, 9};
int[] empty = new int[5];         // five zeros
int[][] grid = new int[3][4];     // 3 rows, 4 columns

nums.length;                      // no brackets
Arrays.sort(nums);
Arrays.toString(nums);            // "[2, 5, 9]", ready to print
Arrays.fill(empty, 7);
int[] copy = Arrays.copyOf(nums, nums.length);
```

</details>

## 4. Classes

<div className="lead">

A class describes a kind of thing: what each one remembers, and what it can do.

</div>

```java
public class Animal {
    private final String name;     // only this class sees it

    public Animal(String name) {   // the constructor builds it
        this.name = name;
    }

    public String getName() {
        return name;
    }

    public void speak() {
        System.out.println(name + " makes a sound");
    }
}

public class Dog extends Animal {  // a Dog is a kind of Animal
    public Dog(String name) {
        super(name);               // Animal goes first
    }

    @Override                      // replaces Animal's version
    public void speak() {
        System.out.println(getName() + " barks");
    }
}
```

Always write `@Override` when you replace a method. If you misspell the name, Java tells you instead of quietly adding a second method.

### Interface, Abstract Class or Record?

<Choose
  caption="A class can have many interfaces, but only one parent."
  rows={[
    { when: "A promise: \"I can do this\"", pick: "interface" },
    { when: "A half-finished parent that shares code", pick: "abstract class" },
    { when: "Just holds some values", pick: "record" },
    { when: "A fixed list of choices", pick: "enum" },
  ]}
/>

```java
interface Shape {
    double area();         // no body: each shape writes its own
}

record Circle(double radius) implements Shape {
    public double area() { return Math.PI * radius * radius; }
}

Circle c = new Circle(2);
c.radius();                // a record writes this for you

enum Light {
    RED, YELLOW, GREEN;    // the ; is needed before a method
    boolean mustStop() { return this == RED; }
}

abstract class Vehicle {
    abstract void move();  // each child must write this
    void honk() {          // shared by all
        System.out.println("Beep");
    }
}
```

<details>
<summary>Interfaces Can Hold Some Code Too</summary>

```java
interface Greeter {
    String name();

    default void greet() {  // each class gets this free
        System.out.println("Hi, " + name());
    }

    static Greeter of(String name) {  // Greeter.of("Ada")
        return () -> name;
    }
}
```

An interface can't hold changing data. Any value in it is a constant.

</details>

<details>
<summary>Who Can See It?</summary>

| Word | Same class | Same package | Child classes | Everyone |
|---|---|---|---|---|
| `private` | Yes | No | No | No |
| (nothing) | Yes | Yes | Only in the same package | No |
| `protected` | Yes | Yes | Yes | No |
| `public` | Yes | Yes | Yes | Yes |

</details>

<details>
<summary>static: One Shared Copy</summary>

```java
class Ticket {
    static int sold = 0;  // one number, shared by all tickets
    final int id;         // each ticket has its own

    Ticket() {
        sold++;
        id = sold;
    }
}

Ticket.sold;              // use the class name
```

A static method can't use `this`, because it doesn't belong to any one object.

</details>

<details>
<summary>Writing equals, hashCode and toString Yourself</summary>

A record does all three for you. In a normal class, write `equals` and `hashCode` **together**, or `HashMap` and `HashSet` won't find your objects.

```java
@Override
public boolean equals(Object o) {
    return o instanceof Person p
        && age == p.age && Objects.equals(name, p.name);
}

@Override
public int hashCode() {
    return Objects.hash(name, age);
}

@Override
public String toString() {
    return "Person{name='" + name + "', age=" + age + "}";
}
```

</details>

## 5. When Things Go Wrong

<div className="lead">

Put risky code in `try`, and say what to do about it in `catch`. The `finally` part runs either way.

</div>

```java
try {
    riskyThing();
} catch (IOException e) {
    System.out.println("Couldn't read it: " + e.getMessage());
} finally {
    System.out.println("Always runs");
}

throw new IllegalArgumentException("Age can't be negative");
```

<div className="stack">

| Kind | Example | What Java wants |
|---|---|---|
| **Checked** | `IOException` | Catch it, or add `throws IOException` to your method |
| **Unchecked** | `NullPointerException` | Nothing, because it's usually a mistake to fix |

</div>

**For files, open them inside `try ( )`,** and Java closes them for you:

```java
try (var file = new FileReader("notes.txt");
     var reader = new BufferedReader(file)) {
    System.out.println(reader.readLine());
} catch (IOException e) {
    System.out.println("Couldn't read it: " + e.getMessage());
}
```

**Your own exception** is a small class, which you then throw like any other:

```java
class OutOfStockException extends RuntimeException {
    OutOfStockException(String message) { super(message); }
}

throw new OutOfStockException("No more books");
```

## 6. Streams: Work Through a List

<div className="lead">

A stream is an assembly line: items go in, each step does one thing, and a result comes out.

</div>

<Flow
  play
  caption="Nothing runs until the last step asks for a result."
  steps={[
    { title: "1 2 3 4 5" },
    { value: "filter", title: "Keep the even ones", note: "2 4" },
    { value: "map", title: "Change each one", note: "4 16" },
    { value: "toList", title: "Collect", note: "[4, 16]" },
  ]}
/>

```java
List<Integer> nums = List.of(1, 2, 3, 4, 5);

List<Integer> squares = nums.stream()
    .filter(n -> n % 2 == 0)
    .map(n -> n * n)
    .toList();                    // [4, 16]
```

`n -> n * n` is a **lambda**, a tiny function with no name: it takes `n` and gives back `n * n`. When a lambda only calls one method, `::` is shorter, so `System.out::println` means `n -> System.out.println(n)`.

<div className="stack">

| You want to | Write | You get |
|---|---|---|
| Add them up | `nums.stream().mapToInt(n -> n).sum()` | `15` |
| Ask "do any?" | `nums.stream().anyMatch(n -> n > 3)` | `true` |
| Ask "do all?" | `nums.stream().allMatch(n -> n > 3)` | `false` |
| Count them | `nums.stream().filter(n -> n > 3).count()` | `2` |
| Do something with each | `nums.forEach(System.out::println)` | Each one printed |

</div>

<details>
<summary>More Stream Endings</summary>

```java
nums.stream().max(Integer::compareTo);  // an Optional (see below)

// {false=[1, 3, 5], true=[2, 4]}
nums.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));

// words grouped by length
words.stream()
    .collect(Collectors.groupingBy(String::length));

// "1, 2, 3, 4, 5"
nums.stream()
    .map(String::valueOf)
    .collect(Collectors.joining(", "));
```

</details>

<details>
<summary>Optional: A Box That May Be Empty</summary>

It reminds you to handle "nothing found", instead of crashing on `null`.

```java
Optional<String> found = words.stream()
    .filter(w -> w.startsWith("a"))
    .findFirst();

found.orElse("none");  // the value, or a fallback
found.ifPresent(System.out::println); // only if there's something
found.map(String::toUpperCase);  // change it if it's there
```

Avoid `.get()`: it crashes when the box is empty.

</details>

## 7. Traps That Catch Everyone

<div className="lead">

Most of these compile without a complaint and then do something you didn't expect.

</div>

<Compare
  caption={"== asks \"is it the same object?\", not \"does it say the same thing?\""}
  items={[
    { level: "bad", title: "Sometimes true, sometimes not", text: "if (name == other)" },
    { level: "good", title: "Compares the text", text: "if (name.equals(other))" },
  ]}
/>

<div className="stack">

| You write | What happens | Write this instead |
|---|---|---|
| `==` on two `Integer`s | It seems to work up to 127, then stops | `a.equals(b)` |
| `5 / 2` | You get `2`, because whole numbers drop the rest | `5 / 2.0` |
| `list.remove(1)` | It removes position 1, not the number 1 | `list.remove(Integer.valueOf(1))` |
| `list.remove(x)` inside a for-each loop | It usually crashes | `list.removeIf(x -> x < 0)` |

</div>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you compare two Strings?", answer: "With a.equals(b). Using == only checks whether they're the same object, which is sometimes true and sometimes not." },
    { ask: "What's the difference between an interface and an abstract class?", answer: "An interface is a promise of what a class can do. An abstract class is a half-finished parent that shares code. A class can have many interfaces but one parent." },
    { ask: "Which collection counts how often each word appears?", answer: "A Map, such as HashMap<String, Integer>, with merge(word, 1, Integer::sum)." },
    { ask: "What does static mean?", answer: "It belongs to the class, so there's one copy shared by every object." },
    { ask: "What is 7 / 2 in Java?", answer: "3, because whole numbers drop the rest. For 3.5, write 7 / 2.0." },
  ]}
/>

## Extra Details

<details>
<summary>All the Basic Types</summary>

| Type | Size | Capital version |
|---|---|---|
| `byte` | 8 bits | `Byte` |
| `short` | 16 bits | `Short` |
| `int` | 32 bits, up to about 2.1 billion | `Integer` |
| `long` | 64 bits | `Long` |
| `float` | 32 bits, needs an `f`: `3.14f` | `Float` |
| `double` | 64 bits | `Double` |
| `char` | 16 bits | `Character` |
| `boolean` | true or false | `Boolean` |

Java swaps between the two for you (**boxing**). To read a number from text: `Integer.parseInt("42")`.

</details>

<details>
<summary>Generics: A Type to Fill In Later</summary>

```java
class Box<T> {                        // T is a placeholder
    private T value;
    void set(T value) { this.value = value; }
    T get() { return value; }
}

Box<String> box = new Box<>();        // here, T is String
```

| Written | Means |
|---|---|
| `<T extends Number>` | T must be a kind of number |
| `List<? extends Number>` | A list to **read** numbers from |
| `List<? super Integer>` | A list you can **add** Integers to |

</details>

<details>
<summary>Checking the Type as You Go (Java 16 and 21)</summary>

```java
if (thing instanceof String s) {  // checks it, and names it s
    System.out.println(s.length());
}

String kind = switch (thing) {    // Java 21
    case Integer i -> "a number: " + i;
    case String s -> "text: " + s;
    default -> "something else";
};
```

</details>

<details>
<summary>Doing Things at the Same Time</summary>

```java
Thread t = new Thread(() -> System.out.println("working"));
t.start();
t.join();  // wait for it (may throw InterruptedException)

// Four workers sharing the jobs
ExecutorService pool = Executors.newFixedThreadPool(4);
pool.submit(() -> doWork());
pool.shutdown();       // finish what's queued, take no more

AtomicInteger counter = new AtomicInteger();
counter.incrementAndGet();  // safe from several threads

synchronized (lock) {  // one thread at a time in here
    // ...
}
```

</details>

<details>
<summary>Other Small Things</summary>

```java
// Text over several lines (Java 15)
String page = """
    Line 1
    Line 2
    """;

// Leave two loops at once
outer:
for (int i = 0; i < 5; i++) {
    for (int j = 0; j < 5; j++) {
        if (i * j == 6) break outer;
    }
}

// Common shapes for lambdas
Function<Integer, Integer> square = x -> x * x; // one in, one out
Predicate<Integer> isEven = x -> x % 2 == 0;  // yes or no
Consumer<String> print = System.out::println;  // returns nothing
Supplier<String> hello = () -> "hi";          // takes nothing in
```

</details>
