---
title: Go Quick Reference
sidebar_label: Go
description: "A Go refresher in plain words: slices, maps, structs, errors, interfaces, goroutines and channels, with code you can copy."
tags: [go, golang, backend, concurrency, cheatsheet]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Go is Google's language for servers and command-line tools. It leaves things out on purpose: there's usually one way to do something, it builds in seconds, and you ship **one file** that runs without installing anything else. Docker and Kubernetes are written in it.

Here for the part Go is famous for? Go to [Goroutines](#8-goroutines-many-things-at-once).

## If You Only Remember Six Things

1. **`:=` makes a new variable, and `=` changes an old one.**
2. **Errors are ordinary return values.** Check `if err != nil` straight after the call.
3. **A capital first letter makes a name public.** `Save` can be used by other packages, and `save` can't.
4. **Structs and arrays are copied. Slices and maps are shared.**
5. **`go doThis()` runs it at the same time**, but the program doesn't wait for it unless you say so.
6. **There are no classes.** You have structs with functions attached, and interfaces.

:::note Running Go
Install it from [go.dev/dl](https://go.dev/dl/), or try things online in the [Go Playground](https://go.dev/play/).
:::

## 1. Start a Project

<div className="lead">

One command makes a project, and `go run .` builds and runs it.

</div>

```bash
go mod init example.com/hello   # start a project (makes go.mod)
go run .                        # build and run
go build                        # make the one file you ship
go test ./...                   # run every test
go fmt ./...                    # tidy the layout, no settings to argue about
go get github.com/google/uuid   # add a package
go mod tidy                     # drop packages you don't use
```

```go title="main.go"
package main

import "fmt"

func main() {
	fmt.Println("Hello")
}
```

- The program starts at `main` in `package main`.
- **An unused variable or import is an error,** not a warning. Use `_` to throw a value away.
- Older courses set up something called `GOPATH`. You don't need it any more, because `go.mod` replaced it.

## 2. Variables

<div className="lead">

Use `:=` inside functions and let Go work out the type. Nothing is ever empty by accident: every type has a starting value.

</div>

```go
name := "Sam"          // Go works out the type
var count int          // starts at 0
const limit = 10       // can't change

price := 9.99
whole := int(price)    // 9: you must convert by hand
text := fmt.Sprintf("%s has %d", name, count)
```

<div className="stack">

| Type | Starts as |
| --- | --- |
| `int`, `float64` | starts as `0` |
| `string` | starts as `""`, an empty text |
| `bool` | starts as `false` |
| Pointers, slices, maps, functions, interfaces | start as `nil`, which means nothing there |

</div>

**Watch out:** `:=` inside an `if` or a loop makes a *new* variable with the same name, and the outer one stays as it was. This is called **shadowing**.

## 3. Lists and Maps

<div className="lead">

A **slice** is a list that can grow. A **map** finds a value by its key.

</div>

```go
nums := []int{1, 2, 3}
nums = append(nums, 4)       // always store the result
first := nums[0]             // 1
middle := nums[1:3]          // [2 3], the end isn't included

ages := map[string]int{"Ana": 30}
ages["Ben"] = 25
delete(ages, "Ana")

age, ok := ages["Zoe"]       // 0, false: she isn't there
```

- **A missing key gives you the starting value,** not an error. That's what `ok` is for.
- **Maps have no order.** Go mixes it up on purpose, so sort the keys if order matters.
- **A `nil` map can be read but not written.** Make one with `make(map[string]int)` first.

<details>
<summary>The Slice Trap: Two Slices, One List</summary>

Cutting a slice doesn't copy it. Both look at the same list underneath:

```go
a := []int{1, 2, 3}
b := a[:2]
b[0] = 99
fmt.Println(a)               // [99 2 3]
```

To get your own copy, use `slices.Clone(a)`. A real **array**, such as `[3]int{1, 2, 3}`, has a fixed size and *is* copied. You'll rarely need one.

</details>

## 4. If, Loops and Switch

<div className="lead">

`for` is the only loop, and it does everything. There are no brackets around conditions.

</div>

```go
for i := range 3 { }             // 0, 1, 2 (Go 1.22 and later)
for i, n := range nums { }       // position and value
for key, value := range ages { } // in any order
for count < 10 { count++ }       // like while
for { break }                    // forever, until break

if age, ok := ages["Ben"]; ok {  // make it, then test it
	fmt.Println(age)
}

switch day {
case "Sat", "Sun":
	fmt.Println("Weekend")
default:
	fmt.Println("Work")
}
```

A `switch` stops after the first match by itself, so you don't write `break`.

## 5. Functions and Errors

<div className="lead">

A function can give back several values. The last one is usually an error, and `nil` means it went fine.

</div>

```go
func divide(a, b float64) (float64, error) {
	if b == 0 {
		return 0, errors.New("can't divide by zero")
	}
	return a / b, nil
}

result, err := divide(10, 0)
if err != nil {
	return fmt.Errorf("working out the price: %w", err)
}
fmt.Println(result)
```

- **Deal with the error first and leave early.** The normal path then runs straight down the page.
- **`%w` wraps the error,** adding where it happened. Later, `errors.Is(err, os.ErrNotExist)` can still find the original inside.
- **`defer` runs something when the function ends,** whatever happens. Put it right after opening something:

```go
file, err := os.Open("notes.txt")
if err != nil {
	return err
}
defer file.Close()
```

<details>
<summary>More About Defer and Panic</summary>

- Several `defer` lines run **last one first**.
- Their arguments are worked out straight away, not at the end.
- Don't put `defer` in a long loop, because nothing closes until the whole function ends.
- **`panic`** is for bugs that should stop the program. For things that can normally go wrong, such as a missing file, return an error.
- **`recover`**, used inside a deferred function, stops a panic. Web servers use it so that one bad request doesn't take everything down.

</details>

## 6. Structs and Pointers

<div className="lead">

A **struct** groups fields together, and you attach functions to it. Use a pointer (`*`) when the function should change the original.

</div>

```go
type Account struct {
	Owner   string
	Balance int
}

// The * means: change the real one, not a copy
func (a *Account) Deposit(amount int) {
	a.Balance += amount
}

acc := Account{Owner: "Sam"}
acc.Deposit(50)
fmt.Println(acc.Balance)     // 50
```

<Compare
  caption="Leaving out the * is a classic bug. It runs, and nothing changes."
  items={[
    { title: "func (a Account)", text: "Gets a photocopy\nChanges are thrown away", note: "Fine for small things you only read", level: "ok" },
    { title: "func (a *Account)", text: "Gets the original\nChanges stay", note: "Use it when in doubt", level: "good" },
  ]}
/>

`&x` means "where x lives", and `*p` means "what's at that address". A pointer can be `nil`, and using one that is crashes the program.

**There's no inheritance.** Put one struct inside another, and you can use its fields and functions directly. That's called **embedding**.

<details>
<summary>Structs and JSON</summary>

```go
type User struct {
	Name  string `json:"name"`
	Email string `json:"email,omitempty"`
}

data, err := json.Marshal(User{Name: "Sam"})
// {"name":"Sam"}

var u User
err = json.Unmarshal([]byte(`{"name":"Ana"}`), &u)
```

The fields need a capital letter. Otherwise the JSON package can't see them, and silently skips them.

</details>

## 7. Interfaces

<div className="lead">

An interface is a list of functions something must have. If a type has them, it fits. You never write "implements".

</div>

```go
type Notifier interface {
	Notify(message string) error
}

type Email struct{ Address string }

func (e Email) Notify(message string) error {
	fmt.Println("To", e.Address+":", message)
	return nil
}

func alert(n Notifier) error {
	return n.Notify("Server is down")
}

alert(Email{Address: "you@example.com"})
```

Your tests can pass in a fake `Notifier`, and `alert` never knows.

- **Keep them small.** One or two functions is normal.
- **`any`** (the old `interface{}`) accepts everything. To find out what's inside, use a type switch:

```go
switch v := value.(type) {
case int:
	fmt.Println("a number", v)
case string:
	fmt.Println("some text", v)
}
```

<details>
<summary>Generics: One Function, Many Types</summary>

```go
func largest[T cmp.Ordered](items []T) T {
	best := items[0]
	for _, item := range items {
		best = max(best, item)
	}
	return best
}

largest([]int{3, 9, 4})          // 9
largest([]string{"a", "c", "b"}) // c
```

`cmp.Ordered` means anything you can compare with `<`, such as numbers and text.

</details>

## 8. Goroutines: Many Things at Once

<div className="lead">

Put `go` in front of a call and it runs on the side. They're so light that thousands at once are fine.

</div>

`main` doesn't wait for them, so count them with a **WaitGroup**:

```go
var wg sync.WaitGroup

for _, site := range sites {
	wg.Add(1)
	go func() {
		defer wg.Done()
		check(site)
	}()
}

wg.Wait()   // stop here until all are done
```

**Two goroutines changing the same thing is a bug** called a data race. Let only one in at a time with a lock:

```go
var mu sync.Mutex

mu.Lock()
total++
mu.Unlock()
```

Let Go look for races while your tests run:

```bash
go test -race ./...
```

<details>
<summary>Why Old Code Has "site := site" in Loops</summary>

Before Go 1.22, every turn of a loop shared one variable, so goroutines often all saw the last value. People copied it by hand to avoid that. Each turn now gets its own, as long as `go.mod` says `go 1.22` or later.

</details>

## 9. Channels: Passing Things Between Them

<div className="lead">

A channel is a pipe. One goroutine puts something in, another takes it out, and each waits for the other.

</div>

<Flow
  play
  caption="Like handing over a parcel: both people must be there."
  steps={[
    { title: "Make a pipe", note: "make(chan int)" },
    { title: "Send", note: "pipe <- 5, and wait" },
    { title: "Receive", note: "n := <-pipe" },
    { title: "Close", note: "\"Nothing more is coming\"" },
  ]}
/>

```go
results := make(chan int)

go func() {
	defer close(results)     // the sender closes it
	for i := range 3 {
		results <- i * 10
	}
}()

for r := range results {     // stops when it's closed
	fmt.Println(r)           // 0, 10, 20
}
```

- **A buffered channel,** `make(chan int, 5)`, holds 5 before the sender has to wait. It's a letterbox instead of a handover.
- **Only the sender should close it.** Sending on a closed channel crashes the program.
- **`select`** waits for whichever comes first, which is how you add a time limit:

```go
select {
case r := <-results:
	fmt.Println(r)
case <-time.After(2 * time.Second):
	fmt.Println("Too slow")
}
```

<Choose
  caption="Lock or channel?"
  rows={[
    { when: "Several goroutines update one number or map", pick: "sync.Mutex", why: "Simple and quick" },
    { when: "Handing work or results over", pick: "Channel", why: "Only one of them has it at a time" },
    { when: "Only waiting until all are done", pick: "sync.WaitGroup" },
    { when: "Telling many to stop", pick: "context.Context", why: "Cancel once, and they all hear it" },
  ]}
/>

## 10. A Small Web Server

<div className="lead">

You don't need a framework. The standard library can do it.

</div>

```go
package main

import (
	"encoding/json"
	"log"
	"net/http"
)

func main() {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{
			"id": r.PathValue("id"),
		})
	})

	log.Fatal(http.ListenAndServe("localhost:8080", mux))
}
```

Every request gets its own goroutine, so anything they share needs a lock. `{id}` in the address needs Go 1.22 or later.

## Common Mistakes

<Choose
  caption="What went wrong?"
  rows={[
    { when: "declared and not used", pick: "Delete it, or use _", why: "Go refuses to build with leftovers" },
    { when: "The program ends before the work is done", pick: "Wait with a WaitGroup" },
    { when: "all goroutines are asleep - deadlock!", pick: "Someone waits on a channel nobody uses", why: "Often a missing close()" },
    { when: "My change disappeared", pick: "Use a pointer", why: "The function got a copy" },
    { when: "assignment to entry in nil map", pick: "make() the map first" },
    { when: "A JSON field is always empty", pick: "Start it with a capital letter" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between := and =?", answer: ":= makes a new variable. = changes one that already exists." },
    { ask: "How does a function say that something went wrong?", answer: "It returns an error as the last value. nil means it was fine." },
    { ask: "How do you make a function visible to other packages?", answer: "Start its name with a capital letter." },
    { ask: "How does a type implement an interface?", answer: "Just by having the functions. You don't declare it." },
    { ask: "Who should close a channel?", answer: "The sender. Sending on a closed channel crashes the program." },
  ]}
/>

**Watch it explained** (freeCodeCamp.org): [Learn Go Programming](https://www.youtube.com/watch?v=YS4e4q9oBaU) is almost 7 hours. It's from 2019, so skip its setup part. [Go Programming with Bonus Projects](https://www.youtube.com/watch?v=un6ZyFkqFKo) is the newer one.

**Go deeper:** the interactive [Tour of Go](https://go.dev/tour/), then [Effective Go](https://go.dev/doc/effective_go).
