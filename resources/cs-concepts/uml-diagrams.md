---
id: uml-diagrams
title: UML Diagrams
sidebar_label: UML Diagrams
description: How to read and draw the common UML diagrams in plain words, with what each arrow means and Mermaid and PlantUML examples.
tags: [uml, diagrams, architecture, class-diagram, software-design]
---

import { Choose, Compare } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

**UML** is a shared set of symbols for drawing software. Like road signs, each shape has one agreed meaning, so anyone can read your drawing.

Forgot an arrow? Go to [What the Arrows Mean](#what-the-arrows-mean).

## If You Only Remember Three Things

1. **Pick the diagram by your question,** such as "What are the parts?" or "What happens, in what order?"
2. **Two diagrams cover most needs:** class, for the parts, and sequence, for the order.
3. **Leave things out,** because a diagram that shows everything explains nothing.

## 1. Which Diagram Do I Need?

<div className="lead">

Start from your question. Most of the time you'll want one of the first two.

</div>

<Choose
  caption="What do you want to show?"
  rows={[
    { when: "What are the parts, and how are they related?", pick: "Class diagram" },
    { when: "Who talks to whom, in what order?", pick: "Sequence diagram", why: "Great for API calls" },
    { when: "What are the steps and decisions?", pick: "Activity diagram", why: "A flowchart" },
    { when: "What states can this be in?", pick: "State diagram", why: "Such as: ordered, shipped, delivered" },
    { when: "Who can do what?", pick: "Use case diagram", why: "People and their goals" },
    { when: "Which server does this run on?", pick: "Deployment diagram" },
  ]}
/>

## 2. Sequence Diagrams

<div className="lead">

Read it like a comic, from top to bottom. Each column is someone, and each arrow is a message.

</div>

```mermaid
sequenceDiagram
    actor You
    You->>Website: Log in
    Website->>Database: Is this password right?
    Database-->>Website: Yes
    Website-->>You: Welcome back
```

Solid arrows ask, and dashed arrows answer.

## 3. Class Diagrams

<div className="lead">

Each class is one box with three parts: its name, what it knows, and what it can do.

</div>

```mermaid
classDiagram
    class Dog {
        -string breed
        +fetch() void
    }
```

The sign in front says who may use it:

| Sign | Who may use it |
|---|---|
| `+` | Anyone (public) |
| `-` | Only this class (private) |
| `#` | This class and its children (protected) |

### What the Arrows Mean

```mermaid
classDiagram
    direction LR
    Animal <|-- Dog : is a
    House *-- Room : owns
    Team o-- Player : has
    Printable <|.. Report : promises to
    Student --> School : knows
    Chef ..> Knife : uses briefly
```

<div className="stack">

| Relationship | In plain words | Looks like |
|---|---|---|
| **Inheritance** | A dog *is an* animal | Solid line, hollow triangle at the parent |
| **Composition** | A house *owns* its rooms. No house, no rooms. | Solid line, **filled** diamond at the owner |
| **Aggregation** | A team *has* players, who exist without it | Solid line, **hollow** diamond at the owner |
| **Realization** | A report *promises to do* what Printable describes | **Dashed** line, hollow triangle |
| **Association** | A student *knows* their school | Solid line, often with a plain arrow |
| **Dependency** | A chef *uses* a knife for a moment | **Dashed** line, plain arrow |

</div>

The two diamonds confuse everyone, so ask: **if the whole disappears, do the parts disappear too?**

<Compare
  caption="Not sure? Use a plain line. A wrong diamond is worse than none."
  items={[
    { title: "Yes: filled diamond", text: "Knock down the house and the rooms are gone.", note: "Composition", level: "ok" },
    { title: "No: hollow diamond", text: "Close the team and the players carry on.", note: "Aggregation", level: "ok" },
  ]}
/>

### Numbers on the Ends

They say how many there are. Don't leave them off, since they're often the most useful part.

| Written | Means |
|---|---|
| `1` | Exactly one |
| `0..1` | None or one |
| `*` | Any number |
| `1..*` | At least one |

## 4. Drawing Your Own

<div className="lead">

Write your diagram as text, so it lives next to your code and is easy to change. **Mermaid** works on GitHub and on this site.

</div>

<details>
<summary>A Full Class Diagram in Mermaid, with the Result</summary>

````markdown
```mermaid
classDiagram
    class Animal {
        <<abstract>>
        #string name
        #int age
        +Animal(name: string)
        +makeSound()* void
        +getName() string
    }

    class Dog {
        -string breed
        +makeSound() void
        +fetch() void
    }

    class Cat {
        +makeSound() void
    }

    class Owner {
        -string name
        +feed(a: Animal) void
    }

    class Vet {
        <<interface>>
        +checkup(a: Animal) void
    }

    class VetClinic {
        +checkup(a: Animal) void
    }

    Animal <|-- Dog : inherits
    Animal <|-- Cat : inherits
    Owner "1" o-- "0..*" Animal : owns
    VetClinic ..|> Vet : implements
    Owner ..> Vet : depends on
```
````

```mermaid
classDiagram
    class Animal {
        <<abstract>>
        #string name
        #int age
        +Animal(name: string)
        +makeSound()* void
        +getName() string
    }

    class Dog {
        -string breed
        +makeSound() void
        +fetch() void
    }

    class Cat {
        +makeSound() void
    }

    class Owner {
        -string name
        +feed(a: Animal) void
    }

    class Vet {
        <<interface>>
        +checkup(a: Animal) void
    }

    class VetClinic {
        +checkup(a: Animal) void
    }

    Animal <|-- Dog : inherits
    Animal <|-- Cat : inherits
    Owner "1" o-- "0..*" Animal : owns
    VetClinic ..|> Vet : implements
    Owner ..> Vet : depends on
```

</details>

<details>
<summary>Mermaid Arrows to Copy</summary>

The symbol goes next to the parent or owner.

| Type this | Meaning |
|---|---|
| `Animal <\|-- Dog` | Dog is an Animal (inheritance) |
| `House *-- Room` | House owns Room (composition) |
| `Team o-- Player` | Team has Player (aggregation) |
| `Printable <\|.. Report` | Report implements Printable (realization) |
| `Student --> School` | Student knows School (association) |
| `Chef ..> Knife` | Chef depends on Knife (dependency) |

</details>

<details>
<summary>The Same Diagram in PlantUML</summary>

PlantUML is common in Confluence and Jira. The arrows are the same as Mermaid's.

```plantuml
@startuml
abstract class Animal {
  # name : string
  # age : int
  + Animal(name: string)
  + {abstract} makeSound() : void
  + getName() : string
}

class Dog {
  - breed : string
  + makeSound() : void
  + fetch() : void
}

class Cat {
  + makeSound() : void
}

interface Vet {
  + checkup(a: Animal) : void
}

class VetClinic {
  + checkup(a: Animal) : void
}

class Owner {
  - name : string
  + feed(a: Animal) : void
}

Animal <|-- Dog
Animal <|-- Cat
Vet <|.. VetClinic
Owner "1" o-- "0..*" Animal
Owner ..> Vet

@enduml
```

</details>

<details>
<summary>More Symbols</summary>

| Symbol | Meaning |
|---|---|
| `~` | Only code in the same package |
| Underlined | Belongs to the class, not to one object (static) |
| *Italic* | Only an outline, filled in by its children (abstract) |
| `«interface»` | A list of promises with no code |
| `2..5` | Between 2 and 5 |

UML has 14 diagram types. Others you may see: **object** (real examples at one moment), **component** (large pieces and how they connect) and **package** (how code is grouped).

</details>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    {
      ask: "Which diagram shows who talks to whom, and in what order?",
      answer: "A sequence diagram. You read it from top to bottom.",
    },
    {
      ask: "Filled or hollow diamond: a house and its rooms?",
      answer: "Filled (composition), because without the house there are no rooms.",
    },
    {
      ask: "What does a hollow triangle on a solid line mean?",
      answer: "Inheritance: this is a kind of that. The triangle sits at the parent.",
    },
    {
      ask: "What does 0..1 mean at the end of a line?",
      answer: "None or one.",
    },
  ]}
/>

**Tools:** [Mermaid](https://mermaid.js.org/syntax/classDiagram.html) and [PlantUML](https://plantuml.com/class-diagram) for text, or [draw.io](https://www.diagrams.net/) for drawing by hand.
