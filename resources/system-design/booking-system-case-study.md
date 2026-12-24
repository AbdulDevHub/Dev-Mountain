---
id: booking-system-case-study
title: "Case Study: A Hotel Booking App"
sidebar_label: Hotel Booking Case Study
description: "Design a booking app step by step: never sell the last room twice, survive a double tap on Pay, and keep search fast."
tags: [system-design, interview-prep, databases]
---

import { Flow, Choose, Compare, Bars } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

Two people tap **Book** on the last room at the same moment. Only one may get it. That's the whole challenge of a booking app, and the same design works for concert tickets, flights and doctor's appointments.

<Flow
  play
  caption="Looking is allowed to be slightly wrong. Booking isn't."
  steps={[
    { title: "Search", note: "Fast, maybe a few seconds old" },
    { title: "Pick a room", note: "Still only looking" },
    { title: "Book", note: "Check again in the real database" },
    { title: "Pay", note: "The room is held for you" },
    { title: "Confirmed", note: "Email goes out later" },
  ]}
/>

It follows the steps from [Answering an Interview Question](./system-design-fundamentals.md#7-answering-an-interview-question).

## If You Only Remember Four Things

1. **Looking and booking are different jobs.** Looking must be fast, and booking must be right.
2. **Lock the row, check it, then change it,** all in one transaction.
3. **Give each booking attempt its own ID,** so a double tap doesn't book twice.
4. **The search page may be out of date.** Always check again before you sell.

## 1. Ask and Estimate

<div className="lead">

People look far more than they book, so most of the design is about reading. The hard part is the few writes.

</div>

What must it do? Search hotels, show free rooms, book, pay and cancel. Then rough numbers, for a very big site:

<Bars
  caption="About 60 times more reading than booking. One database can easily take 17 bookings a second."
  bars={[
    { label: "Bookings", value: 17, display: "17 a second" },
    { label: "Page data", value: 1000, display: "1,000 a second" },
  ]}
/>

<details>
<summary>Where the Numbers Come From</summary>

- 550 million bookings a year is about 1.5 million a day. A day has 86,400 seconds, so that's about 17 a second.
- 500 million visits a month is about 200 a second. Say each one needs about 5 things from the server, so 1,000 a second.

These are averages. Say out loud that a holiday sale could be many times higher.

</details>

## 2. What's Stored

<div className="lead">

Don't store "room 204 is taken". Store how many rooms of each type are left on each night.

</div>

Guests book a *type* of room, such as a double. The hotel picks the actual room when they arrive.

Here are the double rooms in hotel 42:

| Night | Rooms | Booked |
| --- | --- | --- |
| 1 March | 20 | 19 |
| 2 March | 20 | 12 |

- **One row for each night** makes a three-night stay easy to check: all three rows need a free room.
- **Make the rows ahead of time,** say for the next two years, and add one more day every night.
- **Use an SQL database,** because money and rooms must change together or not at all. See [Transactions & Indexes](./transactions-and-indexes.md).

## 3. Never Sell the Last Room Twice

<div className="lead">

Lock the rows before you look at them. The second person has to wait, and then sees that the room is gone.

</div>

<Compare
  caption="The same two people, the same last room."
  items={[
    { title: "Without a lock", text: "Ana checks: 1 left\nBen checks: 1 left\nAna books\nBen books", note: "Two guests, one room", level: "bad" },
    { title: "With a lock", text: "Ana locks and checks: 1 left\nBen waits\nAna books, lock ends\nBen checks: 0 left", note: "Ben is told it's full", level: "good" },
  ]}
/>

```sql
BEGIN;

-- 1. Write down this attempt. The id is the primary key.
INSERT INTO reservations
  (id, hotel_id, room_type, check_in, check_out,
   status, created_at)
VALUES
  ('the-attempt-id', 42, 'double', '2027-03-01', '2027-03-03',
   'waiting for payment', now())
ON CONFLICT (id) DO NOTHING;
-- Nothing added? It's a repeat: ROLLBACK, show the first one.

-- 2. Lock the nights, always in the same order
SELECT night, total - booked AS free
FROM inventory
WHERE hotel_id = 42 AND room_type = 'double'
  AND night >= '2027-03-01' AND night < '2027-03-03'
ORDER BY night
FOR UPDATE;
-- Not 2 rows with a free room each? ROLLBACK and say it's full.

-- 3. Take the room
UPDATE inventory SET booked = booked + 1
WHERE hotel_id = 42 AND room_type = 'double'
  AND night >= '2027-03-01' AND night < '2027-03-03';

COMMIT;
```

This is PostgreSQL. `FOR UPDATE` is the lock. Only people who want the same nights in the same hotel wait for each other.

**Never keep the lock while someone types their card number.** Book the room as "waiting for payment", let go of the lock, and give the room back if they haven't paid within about 10 minutes. Giving it back means setting the reservation to cancelled and lowering `booked` by 1 for each of its nights.

<details>
<summary>Other Ways to Do It</summary>

<div className="stack">

| Way | In plain words | When |
| --- | --- | --- |
| **Lock first** (pessimistic) | Others wait, as above | Many people want the same thing |
| **Check at the end** (optimistic) | Everyone tries. If the row changed since you read it, start again | Clashes are rare |
| **Serializable** | The database makes it look as if everyone went one at a time | Small apps. Be ready to try again when it refuses |

</div>

Always lock rows in the same order. If Ana holds Monday and wants Tuesday while Ben holds Tuesday and wants Monday, each waits for the other. That's a **deadlock**. The database notices and cancels one of them, and your code has to try again.

</details>

## 4. The Double Tap

<div className="lead">

Someone taps **Book** twice, or their phone tries again after a bad connection. Both requests must end in one booking.

</div>

<Flow
  play
  caption="The ID is made once, when the booking page opens. Trying again sends the same one."
  steps={[
    { title: "Page opens", note: "The phone makes a random ID" },
    { title: "First tap", note: "Saved with that ID" },
    { title: "Second tap", note: "Same ID again" },
    { title: "Already there", note: "Send back the first booking" },
  ]}
/>

An action that's safe to repeat is called **idempotent**. The ID must be **unique** in the database, so a second one can't be added even if both arrive at once. That's step 1 in the code above, and it comes before counting rooms. Otherwise someone who just got the last room, and whose phone tries again, is told it's full. There's more in [API Design](./api-design-fundamentals.md#safe-to-repeat-idempotent).

## 5. Fast Search

<div className="lead">

Searching by place, price and "has a pool" is slow in a normal database. Keep a copy in a search engine such as Elasticsearch.

</div>

<Flow
  play
  caption="The search copy is a few seconds behind, and that's fine."
  steps={[
    { title: "Main database", note: "Always right" },
    { title: "A change happens", note: "A new price, say" },
    { title: "Queue", note: "Passes the change on" },
    { title: "Search copy", note: "Updated moments later" },
  ]}
/>

<Choose
  caption="Where should each thing be read from?"
  rows={[
    { when: "Search results and filters", pick: "Search engine", why: "Made for text, maps and filters" },
    { when: "\"3 rooms left\" on the page", pick: "Cache", why: "A few minutes old is fine" },
    { when: "The moment of booking", pick: "Main database", why: "The only one you can trust" },
  ]}
/>

<details>
<summary>How Changes Reach the Search Copy</summary>

A database writes every change in a log before doing anything else. A tool such as Debezium reads that log and puts each change on a queue such as Kafka. This is called **change data capture** (CDC). Your app doesn't have to remember to update two places.

</details>

## 6. What Breaks First?

<div className="lead">

Reading does. Add copies for reading first, and split the data only when one database really can't keep up.

</div>

- **Too many people looking:** add read-only copies of the database. They're slightly behind, so show people their own new booking from the main one.
- **Too much data:** split it by hotel (this is called sharding). Then one booking never needs two databases.
- **People far away:** put the search copy and the cache (ready-made answers) near them, but keep one main database for bookings.

More in [Scaling Databases](./scaling-databases.md).

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "How do you stop two people booking the last room?", answer: "Lock the rows, check, then book, all in one transaction. The second person waits and then sees it's full." },
    { ask: "Someone taps Book twice. What saves you?", answer: "Both taps send the same ID, and the database allows each ID only once." },
    { ask: "The search page says 1 left, but it's gone. Is that a bug?", answer: "No. Search may be slightly behind. The real check happens when they book." },
    { ask: "Why split the data by hotel?", answer: "Everything for one booking stays in one database, so one transaction is enough." },
  ]}
/>

**Next:** [Designing a Chat App](./chat-app-case-study.md).

**Watch it explained:** [Design Software Systems Like a Senior Engineer](https://www.youtube.com/watch?v=soTfFFIQQ8U&t=3480s) (freeCodeCamp.org). The hotel app starts at 58:00. The numbers here are from the course.
