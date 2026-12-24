---
id: graphql
title: "GraphQL: Ask for Exactly What You Need"
sidebar_label: GraphQL
description: "GraphQL in plain words: queries, changes, the schema, a small server to copy, and the traps that make it slow or unsafe."
tags: [graphql, api, system-design, backend, javascript]
---

import { Choose, Compare, Flow } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

With a normal API, the server decides what each address sends back. With GraphQL, you write a list of the fields you want, and you get exactly those, in one trip. It's a buffet instead of a set menu.

<Compare
  caption="A profile page needs a name and some post titles."
  items={[
    { title: "REST", text: "GET /users/7\nGET /users/7/posts", note: "Two trips, with fields you don't use", level: "ok" },
    { title: "GraphQL", text: "{ user(id: 7) {\n    name\n    posts { title }\n} }", note: "One trip, and only what you listed", level: "ok" },
  ]}
/>

Not sure which one to use? See [REST, GraphQL or gRPC](./api-design-fundamentals.md#3-rest-graphql-or-grpc).

## If You Only Remember Five Things

1. **One address, usually `/graphql`.** What you want goes in the request, not in the address.
2. **A query reads, and a mutation changes.**
3. **The schema is the menu.** It lists every type and field, and nothing else can be asked for.
4. **A resolver is the function that fetches one field.**
5. **Status 200 doesn't mean it worked.** Always look for `errors` in the reply.

## 1. Asking for Things

<div className="lead">

The answer has the same shape as the question.

</div>

```graphql
query GetUser($id: ID!) {
  user(id: $id) {
    name
    posts {
      title
    }
  }
}
```

```json
{
  "data": {
    "user": { "name": "Sara", "posts": [{ "title": "Hello" }] }
  }
}
```

**Changing something looks the same.** You also list what you want back:

```graphql
mutation {
  addPost(title: "Second", authorId: "7") {
    id
    title
  }
}
```

**You don't need a special library to call it.** It's a POST with some JSON:

```js
const query = `query GetUser($id: ID!) { user(id: $id) { name } }`

const reply = await fetch("http://localhost:4000/", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { id: "7" } }),
})
const { data, errors } = await reply.json()
```

- **Put values in `variables`,** never glue them into the query text. It's the same rule as with SQL.
- **Apollo Client, urql and Relay** add saved answers and loading states for bigger apps.

## 2. The Schema: What Can Be Asked

<div className="lead">

List your types and their fields. An exclamation mark means "never empty".

</div>

```graphql
type User {
  id: ID!
  name: String!
  posts: [Post!]!
}

type Query {
  user(id: ID!): User
}
```

<div className="stack">

| Written as | Means |
| --- | --- |
| `String` | Text, or nothing (`null`) |
| `String!` | Always text |
| `[Post!]!` | Always a list, maybe an empty one, and never with holes in it |
| `Int`, `Float`, `Boolean`, `ID` | The other built-in types |

</div>

**Be careful with `!`.** If a field with `!` comes back empty, GraphQL throws away the object around it too. If that one also has a `!`, it climbs further, and a single empty field can wipe out the whole answer.

## 3. A Small Server to Copy

<div className="lead">

Write the schema, then one function for each field that needs fetching.

</div>

```bash
npm install @apollo/server graphql
```

```js title="server.mjs"
import { ApolloServer } from "@apollo/server"
import { startStandaloneServer } from "@apollo/server/standalone"

const users = [{ id: "7", name: "Sara" }]
const posts = [{ id: "1", title: "Hello", authorId: "7" }]

const typeDefs = `
  type User {
    id: ID!
    name: String!
    posts: [Post!]!
  }
  type Post {
    id: ID!
    title: String!
    author: User
  }
  type Query {
    user(id: ID!): User
  }
  type Mutation {
    addPost(title: String!, authorId: ID!): Post!
  }
`

const resolvers = {
  Query: {
    user: (_, { id }) => users.find((u) => u.id === id),
  },
  Mutation: {
    addPost: (_, { title, authorId }) => {
      const post = { id: String(posts.length + 1), title, authorId }
      posts.push(post)
      return post
    },
  },
  User: {
    posts: (user) => posts.filter((p) => p.authorId === user.id),
  },
  Post: {
    author: (post) => users.find((u) => u.id === post.authorId),
  },
}

const server = new ApolloServer({ typeDefs, resolvers })
const { url } = await startStandaloneServer(server, { listen: { port: 4000 } })
console.log(`Ready at ${url}`)
```

Start it with Node, and open the address in a browser to try queries by hand:

```bash
node server.mjs
```

<Flow
  play
  caption="Who does what when you ask for Sara and her posts."
  steps={[
    { title: "Check", note: "Is every field in the schema?" },
    { title: "Query.user", note: "Finds Sara" },
    { title: "User.posts", note: "Gets her posts" },
    { title: "Reply", note: "Only the fields you listed" },
  ]}
/>

`name` and `title` need no function, because GraphQL reads them straight from the object.

## 4. Errors

<div className="lead">

Check `errors` first. You can get half an answer and an error in the same reply.

</div>

<div className="stack">

| What happened | What you usually get |
| --- | --- |
| You asked for a field that doesn't exist | Status 400, and `errors` names the field |
| One field failed | Status 200, with `data` **and** `errors` |
| Nothing was found | Status 200, and the field is `null` |
| The server is down | A normal HTTP error, such as 502 |

</div>

Things a person can fix, such as "that name is taken", are better as ordinary fields in the answer. Keep `errors` for things that really broke.

## 5. The Traps

<div className="lead">

People can ask for anything, in any combination. That's the good part and the risky part.

</div>

### It Asks the Database Too Often

100 posts with their authors is one question for the posts, then 100 for the authors. This is the **N+1 problem**. **DataLoader** collects the IDs, and asks once:

```bash
npm install dataloader
```

```js
import DataLoader from "dataloader"

const makeUserLoader = () =>
  new DataLoader(async (ids) => {
    // one trip. With a real database: SELECT ... WHERE id IN (...)
    const rows = users.filter((u) => ids.includes(u.id))
    return ids.map((id) => rows.find((u) => u.id === id)) // same order as the IDs
  })

// a new one for each request, so people never share answers
const { url } = await startStandaloneServer(server, {
  listen: { port: 4000 },
  context: async () => ({ userLoader: makeUserLoader() }),
})

// and in the resolvers
const Post = {
  author: (post, _, context) => context.userLoader.load(post.authorId),
}
```

### Someone Asks for Too Much

A user has posts, a post has an author, an author has posts, and so on forever. A short query can bring down the server. So:

- **Limit how deep** a query can go, and how much it can cost.
- **Never return a whole list.** Ask for a page: `posts(first: 20, after: "...")`.
- **Is it only for your own app?** Allow only a fixed list of the queries your app really uses, called **trusted documents**.

### Someone Sees Too Much

There's one address, so a check at the door isn't enough. **Check in the code that fetches the data:** may this person see this thing? The same post can be reached in several ways, and every way needs the check.

### Saving Copies Is Harder

Browsers and **CDNs** (servers around the world that keep copies) save answers by address, and here every question has the same address. Apollo Client and Relay save by type and ID instead, so always ask for `id`.

## When to Pick It

<Choose
  caption="GraphQL or not?"
  rows={[
    { when: "Phone and web show different parts of the same data", pick: "GraphQL" },
    { when: "Data comes from many places, and pages mix it", pick: "GraphQL", why: "One question covers all of it" },
    { when: "A small app with a few pages", pick: "REST", why: "Less to set up" },
    { when: "Uploading files, or a public API", pick: "REST", why: "Simpler for everyone" },
  ]}
/>

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "What's the difference between a query and a mutation?", answer: "A query reads. A mutation changes something." },
    { ask: "What does [Post!]! mean?", answer: "Always a list, and every item in it is a real post. The list may be empty." },
    { ask: "You get status 200. Did it work?", answer: "Not always. Look for errors in the reply." },
    { ask: "What is the N+1 problem, and what fixes it?", answer: "One question for the list, then one more for each item. DataLoader collects them into one." },
    { ask: "Where do you check what someone may see?", answer: "In the code that fetches the data, because there are many ways to reach it." },
  ]}
/>

**Watch it explained:** [GraphQL Full Course](https://www.youtube.com/watch?v=ed8SzALpx1Q) (freeCodeCamp.org, 4 hours). It's from 2018, so the ideas still hold, but the code is old. Use the server above instead.

**Go deeper:** [Learn GraphQL](https://graphql.org/learn/) from its makers, and the [Apollo Server docs](https://www.apollographql.com/docs/apollo-server/).
