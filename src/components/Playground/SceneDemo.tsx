import { useState, type JSX } from "react"
import CodeBlock from "@theme/CodeBlock"
import { drawBox } from "./scene"
import styles from "./styles.module.css"

/** A small 3D scene drawn by hand: move the camera, switch the light, change the material. */
export default function SceneDemo(): JSX.Element {
  const [turn, setTurn] = useState(35)
  const [distance, setDistance] = useState(6)
  const [fov, setFov] = useState(50)
  const [light, setLight] = useState(true)
  const [standard, setStandard] = useState(true)

  const colour = (lit: number): string => {
    const strength = standard ? (light ? 25 + lit * 75 : 0) : 100
    return `color-mix(in srgb, #3fb27f ${strength}%, black)`
  }

  let result = "The light hits each side differently, so it looks solid."
  if (!standard) result = "MeshBasicMaterial ignores light. Every side is the same colour, so it looks flat."
  else if (!light) result = "It's black because there's no light. This is the most common three.js surprise."

  const slider = (
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    set: (value: number) => void
  ): JSX.Element => (
    <label className={styles.field}>
      <span className={styles.question}>
        {label}: {value}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => set(Number(event.target.value))}
      />
    </label>
  )

  return (
    <section className={styles.panel} aria-label="A Tiny 3D Scene">
      <svg viewBox="-1.5 -1 3 2" className={styles.scene} role="img" aria-label={`A box in 3D. ${result}`}>
        {drawBox(turn, distance, fov).map(({ points, lit }, i) => (
          <polygon
            key={i}
            points={points.map(([x, y]) => `${x},${-y}`).join(" ")}
            fill={colour(lit)}
            stroke={colour(lit)}
            strokeWidth={0.004}
          />
        ))}
      </svg>
      <div className={styles.chips}>
        <button type="button" aria-pressed={light} onClick={() => setLight(!light)}>
          Light
        </button>
        <button type="button" aria-pressed={standard} onClick={() => setStandard(true)}>
          Standard Material
        </button>
        <button type="button" aria-pressed={!standard} onClick={() => setStandard(false)}>
          Basic Material
        </button>
      </div>
      <div className={styles.fields}>
        {slider("Turn the Box", turn, 0, 360, 5, setTurn)}
        {slider("Camera Distance", distance, 3, 14, 0.5, setDistance)}
        {slider("Camera Angle (fov)", fov, 20, 100, 5, setFov)}
      </div>
      <p className={styles.verdict} aria-live="polite">
        {result}
      </p>
      <CodeBlock language="js">
        {`const camera = new THREE.PerspectiveCamera(${fov}, aspect, 0.1, 1000);
camera.position.z = ${distance};
const material = new THREE.Mesh${standard ? "Standard" : "Basic"}Material({ color: 0x3fb27f });
${light ? "scene.add(light);" : "// scene.add(light);   forgot this"}`}
      </CodeBlock>
    </section>
  )
}
