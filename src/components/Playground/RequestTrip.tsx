import { useState, type JSX } from "react"
import styles from "./styles.module.css"

export const stages = [
  { name: "Middleware", job: "Runs first: logging, cookies" },
  { name: "Guard", job: "Are you allowed in?" },
  { name: "Interceptor (before)", job: "Start a timer" },
  { name: "Pipe", job: "Is the data right?" },
  { name: "Controller and Service", job: "Do the work" },
  { name: "Interceptor (after)", job: "Stop the timer, shape the answer" },
]

const filter = "Exception filter"

export const trips = [
  { label: "All Good", send: "POST /users", stop: -1, result: "201 Created. The new user goes back to the visitor." },
  { label: "Not Logged In", send: "GET /users", stop: 1, result: "403 Forbidden. Nothing after the guard ran, so the data was never checked." },
  { label: "Bad Email", send: "POST /users", stop: 3, result: "400 Bad Request. Your controller never saw the bad data." },
  { label: "User Doesn't Exist", send: "GET /users/999", stop: 4, result: "404 Not Found, because the service threw NotFoundException." },
]

/** Pick a request and see how far it gets through a NestJS app. */
export default function RequestTrip(): JSX.Element {
  const [pick, setPick] = useState(0)
  const { send, stop, result } = trips[pick]
  const failed = stop >= 0
  return (
    <section className={styles.panel} aria-label="Follow a Request">
      <div className={styles.chips}>
        {trips.map((trip, i) => (
          <button key={trip.label} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>
            {trip.label}
          </button>
        ))}
      </div>
      <p className={styles.question}>
        Request: <code>{send}</code>
      </p>
      <ol className={styles.trip}>
        {stages.map(({ name, job }, i) => {
          const state = !failed || i < stop ? "passed" : i === stop ? "stopped here" : "skipped"
          return (
            <li key={name} className={state === "passed" ? styles.block : state === "skipped" ? styles.blockOff : styles.blockStop}>
              <span>{name}</span>
              <span className={styles.tripNote}>{state === "passed" ? job : state}</span>
            </li>
          )
        })}
        <li className={failed ? styles.block : styles.blockOff}>
          <span>{filter}</span>
          <span className={styles.tripNote}>{failed ? "Turns the error into a tidy answer" : "not needed"}</span>
        </li>
      </ol>
      <p className={styles.verdict} aria-live="polite">
        <strong>{result.split(".")[0]}.</strong>
        {result.slice(result.indexOf(".") + 1)}
      </p>
    </section>
  )
}
