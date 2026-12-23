---
id: java-quick-reference
title: Java Quick Reference
sidebar_label: Java Cheat Sheet
description: "A Java refresher in plain words: the basic shape, collections, classes, streams and the mistakes that catch everyone."
tags: [java, cheatsheet, reference]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Java makes you say what type everything is, and checks it before the program runs. It's more typing than Python, but many mistakes get caught early.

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
3. **`List`, `Map`, `Set`** hold groups of things. You'll use these far more than arrays.
4. **`List<int>` isn't allowed.** Use the capital version: `List<Integer>`.
5. **`static` belongs to the class,** not to one object.
6. **Length is spelled three ways:** `array.length`, `text.length()`, `list.size()`.

## 1. The Basic Shape

```java
public class Main {
    public static void main(String[] args) {   // the program starts here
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
var words = new ArrayList<String>();   // var: Java works out the type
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

String mood = (x > 0) ? "good" : "bad";   // if / else in one line

switch (day) {
    case "Sat", "Sun" -> System.out.println("Rest");
    default -> System.out.println("Work");
}

for (int i = 0; i < 10; i++) { }
for (String word : words) { }             // each word in words
while (count > 0) { count--; }
do { count++; } while (count < 3);        // always runs at least once
```

Inside a loop, `break` stops it and `continue` skips to the next round.

**Old-style `switch`** uses `case 1:` with a colon, and needs `break;` after each case. Forget it, and Java runs the next case too.

## 2. Text

```java
String s = "Hello";

s.length();                   // 5
s.charAt(0);                  // 'H'
s.substring(1, 3);            // "el"   the end is left out
s.indexOf("l");               // 2, or -1 if it isn't there
s.contains("ell");            // true
s.replace("l", "L");          // "HeLLo"
s.toUpperCase();              // "HELLO"   (and toLowerCase)
s.equalsIgnoreCase("hello");  // true
"a,b".split(",");             // {"a", "b"}
"  hi ".trim();               // "hi"
String.join(", ", words);     // joins a list with commas
"%s is %d".formatted("Ada", 36);   // "Ada is 36"
```

Text never changes in place: each of these gives you a **new** String. When you add to text in a loop, use a `StringBuilder`:

```java
StringBuilder sb = new StringBuilder();
sb.append("a").append("b");
sb.reverse();
sb.toString();                // "ba"
```

## 3. Groups of Things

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

```java
List<String> list = new ArrayList<>();
list.add("a");
list.get(0);
list.set(0, "b");
list.remove(0);               // by position
list.contains("a");
list.size();
list.isEmpty();
Collections.sort(list);
List.of("a", "b");            // a fixed list: adding to it crashes

Map<String, Integer> ages = new HashMap<>();
ages.put("ada", 36);
ages.get("ada");              // 36, or null if it's missing
ages.getOrDefault("zoe", 0);  // 0
ages.containsKey("ada");
ages.remove("ada");
ages.merge("ada", 1, Integer::sum);   // add 1, or start at 1: handy for counting

for (Map.Entry<String, Integer> entry : ages.entrySet()) {
    System.out.println(entry.getKey() + " " + entry.getValue());
}
Map.of("ada", 36);            // a fixed map: adding to it crashes

Set<String> seen = new HashSet<>();
seen.add("a");                // true the first time, false after that
```

<details>
<summary>Queues, stacks and sorted versions</summary>

```java
Deque<Integer> stack = new ArrayDeque<>();
stack.push(1);
stack.peek();                 // look at the top
stack.pop();                  // take the top off

Queue<Integer> queue = new ArrayDeque<>();
queue.offer(1);               // join the back
queue.peek();                 // look at the front
queue.poll();                 // take from the front, or null if empty

PriorityQueue<Integer> smallest = new PriorityQueue<>();
PriorityQueue<Integer> biggest = new PriorityQueue<>(Collections.reverseOrder());

Map<String, List<String>> groups = new HashMap<>();
groups.computeIfAbsent("fruit", k -> new ArrayList<>()).add("apple");  // make the list if needed
```

| Keep things... | Set | Map |
|---|---|---|
| In any order (fastest) | `HashSet` | `HashMap` |
| In the order you added them | `LinkedHashSet` | `LinkedHashMap` |
| Sorted | `TreeSet` | `TreeMap` |

</details>

<details>
<summary>Arrays</summary>

An array has a fixed size.

```java
int[] nums = {5, 2, 9};
int[] empty = new int[5];         // five zeros
int[][] grid = new int[3][4];     // 3 rows, 4 columns

nums.length;                      // no brackets
Arrays.sort(nums);
Arrays.toString(nums);            // "[2, 5, 9]": printing nums directly shows gibberish
Arrays.fill(empty, 7);
int[] copy = Arrays.copyOf(nums, nums.length);
```

</details>

## 4. Classes

```java
public class Animal {
    private final String name;          // private: only this class sees it

    public Animal(String name) {        // the constructor builds it
        this.name = name;
    }

    public String getName() {
        return name;
    }

    public void speak() {
        System.out.println(name + " makes a sound");
    }
}

public class Dog extends Animal {       // a Dog is a kind of Animal
    public Dog(String name) {
        super(name);                    // let Animal do its part first
    }

    @Override                           // Java checks you really replaced something
    public void speak() {
        System.out.println(getName() + " barks");
    }
}
```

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
    double area();                      // no body: each shape writes its own
}

record Circle(double radius) implements Shape {
    public double area() { return Math.PI * radius * radius; }
}

Circle c = new Circle(2);
c.radius();                             // a record writes this, equals and toString for you

enum Day {
    MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY;

    boolean isWeekend() { return this == SATURDAY || this == SUNDAY; }
}

abstract class Vehicle {
    abstract void move();               // each child must write this
    void honk() { System.out.println("Beep"); }   // shared by all
}
```

<details>
<summary>Interfaces can hold some code too</summary>

```java
interface Greeter {
    String name();

    default void greet() {              // every class gets this for free
        System.out.println("Hi, " + name());
    }

    static Greeter of(String name) {    // called as Greeter.of("Ada")
        return () -> name;
    }
}
```

An interface can't hold changing data. Any value in it is a constant.

</details>

<details>
<summary>Who can see it?</summary>

| Word | Same class | Same package | Child classes | Everyone |
|---|---|---|---|---|
| `private` | Yes | No | No | No |
| (nothing) | Yes | Yes | Only in the same package | No |
| `protected` | Yes | Yes | Yes | No |
| `public` | Yes | Yes | Yes | Yes |

</details>

<details>
<summary>static: one shared copy</summary>

```java
class Ticket {
    static int sold = 0;     // one number, shared by all tickets
    final int id;            // each ticket has its own

    Ticket() {
        sold++;
        id = sold;
    }
}

Ticket.sold;                 // use the class name
```

A static method can't use `this`, because it doesn't belong to any one object.

</details>

<details>
<summary>Writing equals, hashCode and toString yourself</summary>

A record does all three for you. For a normal class, write `equals` and `hashCode` **together**, or `HashMap` and `HashSet` won't find your objects.

```java
@Override
public boolean equals(Object o) {
    return o instanceof Person p && age == p.age && Objects.equals(name, p.name);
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

- **Checked** exceptions, such as `IOException`: Java makes you catch them, or add `throws IOException` to your method.
- **Unchecked** ones, such as `NullPointerException`: usually a mistake in your code.

For files, open them inside the `try ( )` and Java closes them for you:

```java
try (BufferedReader reader = new BufferedReader(new FileReader("notes.txt"))) {
    System.out.println(reader.readLine());
} catch (IOException e) {
    System.out.println("Couldn't read it: " + e.getMessage());
}
```

**Your own exception** is a small class. Then `throw new OutOfStockException("No more books");`

```java
class OutOfStockException extends RuntimeException {
    OutOfStockException(String message) { super(message); }
}
```

## 6. Streams: Work Through a List

A stream is an assembly line: items go in, each step does one thing, a result comes out.

<Flow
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
    .filter(n -> n % 2 == 0)      // n -> ... is a lambda: a tiny function
    .map(n -> n * n)
    .toList();                    // [4, 16]

nums.stream().mapToInt(n -> n).sum();        // 15
nums.stream().anyMatch(n -> n > 3);          // true
nums.forEach(System.out::println);           // short for n -> System.out.println(n)
```

<details>
<summary>More stream endings</summary>

```java
nums.stream().max(Integer::compareTo);       // an Optional: maybe empty

nums.stream()
    .collect(Collectors.partitioningBy(n -> n % 2 == 0));   // {false=[1, 3, 5], true=[2, 4]}

words.stream()
    .collect(Collectors.groupingBy(String::length));        // words grouped by length

nums.stream()
    .map(String::valueOf)
    .collect(Collectors.joining(", "));                     // "1, 2, 3, 4, 5"
```

</details>

<details>
<summary>Optional: a box that may be empty</summary>

It reminds you to handle "nothing found", instead of crashing on `null`.

```java
Optional<String> found = words.stream().filter(w -> w.startsWith("a")).findFirst();

found.orElse("none");                 // the value, or a fallback
found.ifPresent(System.out::println); // only runs if there's something
found.map(String::toUpperCase);       // change it if it's there
```

Avoid `.get()`: it crashes when the box is empty.

</details>

## 7. Traps That Catch Everyone

<Compare
  caption={"== asks \"is it the same object?\", not \"does it say the same thing?\""}
  items={[
    { level: "bad", title: "Sometimes true, sometimes not", text: "if (name == other)" },
    { level: "good", title: "Compares the text", text: "if (name.equals(other))" },
  ]}
/>

- **`Integer` has the same problem.** `==` seems to work up to 127, then stops. Use `.equals()`.
- **`5 / 2` is `2`.** Whole numbers drop the rest. Write `5 / 2.0`.
- **`list.remove(1)` removes position 1.** To remove the *number* 1: `list.remove(Integer.valueOf(1))`.
- **Don't add or remove inside a for-each loop.** It crashes. Use `list.removeIf(x -> x < 0)`.

## Quick Check

Answer from memory first, then look.

<QuickCheck
  questions={[
    { ask: "How do you compare two Strings?", answer: "a.equals(b). Using == checks whether they're the same object." },
    { ask: "What's the difference between an interface and an abstract class?", answer: "An interface is a promise of what a class can do. An abstract class is a half-finished parent that shares code. A class can have many interfaces but one parent." },
    { ask: "Which collection counts how often each word appears?", answer: "A Map, such as HashMap<String, Integer>, with merge(word, 1, Integer::sum)." },
    { ask: "What does static mean?", answer: "It belongs to the class, so there's one copy shared by every object." },
    { ask: "What is 7 / 2 in Java?", answer: "3. Whole numbers drop the rest." },
  ]}
/>

## Extra Details

<details>
<summary>All the basic types</summary>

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
<summary>Generics: a type to fill in later</summary>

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
<summary>Checking the type as you go (Java 16 and 21)</summary>

```java
if (thing instanceof String s) {      // checks it, and names it s
    System.out.println(s.length());
}

String kind = switch (thing) {        // Java 21
    case Integer i -> "a number: " + i;
    case String s -> "text: " + s;
    default -> "something else";
};
```

</details>

<details>
<summary>Doing things at the same time</summary>

```java
Thread t = new Thread(() -> System.out.println("working"));
t.start();
t.join();                              // wait for it (may throw InterruptedException)

ExecutorService pool = Executors.newFixedThreadPool(4);   // four workers
pool.submit(() -> doWork());
pool.shutdown();                       // finish what's queued, take no more

AtomicInteger counter = new AtomicInteger();
counter.incrementAndGet();             // safe from several threads

synchronized (lock) {                  // one thread at a time in here
    // ...
}
```

</details>

<details>
<summary>Other small things</summary>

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
Function<Integer, Integer> square = x -> x * x;       // one in, one out
Predicate<Integer> isEven = x -> x % 2 == 0;          // a yes or no question
Consumer<String> print = System.out::println;         // uses it, gives nothing back
Supplier<String> hello = () -> "hi";                  // takes nothing, gives something
```

</details>
