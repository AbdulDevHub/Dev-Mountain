---
id: threejs
title: Three.js
sidebar_label: Three.js
sidebar_position: 1
description: "A Three.js refresher in plain words: scene, camera, light and materials, with a small 3D scene that shows what each one does, and fixes for a black screen."
tags: [webgl, 3d, javascript, graphics]
---

import { Choose, Flow, Nest } from "@site/src/components/Diagrams"
import { SceneFilm } from "@site/src/components/CodeFilms"
import QuickCheck from "@site/src/components/QuickCheck"

Three.js draws 3D in a web page. Think of a **film set**: you place things on a stage, add lights, point a camera, and take 60 photos a second.

Looking at a black or empty screen? Go to [When It Breaks](#6-when-it-breaks).

<Flow
  caption="Every three.js project has these parts."
  play
  loop="Again for each frame, about 60 times a second"
  steps={[
    { value: "Scene", title: "The stage", note: "Holds everything" },
    { value: "Mesh", title: "The things on it", note: "A shape and a surface" },
    { value: "Light", title: "The lamps", note: "No light, black screen" },
    { value: "Camera", title: "The viewer's eye" },
    { value: "Renderer", title: "Takes the photo", note: "Draws it on the page" },
  ]}
/>

## If You Only Remember Six Things

1. **You always need a scene, a camera and a renderer.**
2. **A mesh is a geometry (the shape) plus a material (the surface).**
3. **If it's all black, add a light.**
4. **If you see nothing at all, move the camera back,** because it starts in the middle, inside your object.
5. **Movement is you changing a number a little, every frame.**
6. **Angles are in radians.** `Math.PI` is half a turn.

## 1. What Each Part Changes

<div className="lead">

The light decides whether you see anything at all, and the camera decides how big it looks.

</div>

<SceneFilm />

`fov` is how wide the camera sees, in degrees. A bigger number works like the wide lens on a phone.

## 2. The Smallest Full Example

<div className="lead">

Make the stage, the camera and the renderer, add a cube and a light, then draw it again and again.

</div>

```bash
npm install three
```

```js
// src/main.js
import * as THREE from "three";

// The stage, the eye and the photographer
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  50,   // how wide it sees
  window.innerWidth / window.innerHeight,  // the picture's shape
  0.1,  // nothing closer
  1000  // nothing further
);
camera.position.z = 5;  // step back

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
// sharp, but not too much work
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Something to look at
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0x3fb27f })
);
scene.add(cube);

// Light
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(5, 10, 7);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.5));

// Every frame
const timer = new THREE.Timer();
renderer.setAnimationLoop((time) => {
  timer.update(time);
  cube.rotation.y += timer.getDelta();  // one radian a second
  renderer.render(scene, camera);
});

// When the window changes size
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
```

**Why `getDelta()`?** It's the time since the last frame. Without it, things would move twice as fast on a 120 Hz screen as on a 60 Hz one.

## 3. Where Things Go

<div className="lead">

Every place is three numbers: `x` is right, `y` is up, and `z` comes towards you.

</div>

One unit is whatever you decide, and most people treat it as one metre.

<div className="stack">

| You want to | Write |
|---|---|
| Move it | `cube.position.set(2, 0, -1)` |
| Turn it a quarter turn | `cube.rotation.y = Math.PI / 2` |
| Make it twice as big | `cube.scale.set(2, 2, 2)` |

</div>

### Move Several Things Together

<Nest
  caption="Put things in a Group, and moving the group moves them all."
  boxes={[
    { label: "Scene", inside: [
      { label: "Car", note: "a Group", row: true, on: true, inside: [
        { label: "Body" },
        { label: "Wheel, left" },
        { label: "Wheel, right" },
      ] },
      { label: "Road" },
    ] },
  ]}
/>

## 4. Choosing a Material

<div className="lead">

Start with `MeshStandardMaterial`, which reacts to light like a real surface.

</div>

<Choose
  caption="How should it look?"
  rows={[
    { when: "It should look real", pick: "MeshStandardMaterial", why: "Set roughness and metalness" },
    { when: "Glass, car paint, fabric", pick: "MeshPhysicalMaterial", why: "Looks better, costs more" },
    { when: "A flat colour, or checking if light is the problem", pick: "MeshBasicMaterial", why: "Ignores light" },
    { when: "A cartoon look", pick: "MeshToonMaterial" },
  ]}
/>

## 5. Choosing a Light

<div className="lead">

One `DirectionalLight` for the sun and one soft `AmbientLight` is a good start.

</div>

| Light | Like |
|---|---|
| `AmbientLight` | A soft glow from everywhere, without shadows |
| `DirectionalLight` | The sun |
| `PointLight` | A bulb |
| `SpotLight` | A torch |
| `HemisphereLight` | Sky above, ground below |

A bulb gets weaker with distance, so `PointLight` and `SpotLight` often need a big number, such as `50`.

**Shadows are off at first,** and need four switches:

```js
renderer.shadowMap.enabled = true;
sun.castShadow = true;
cube.castShadow = true;
ground.receiveShadow = true;
```

## 6. When It Breaks

<div className="lead">

First find out if it's the light or the camera. If `MeshBasicMaterial` shows the object, you need a light.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "Everything is black", pick: "Add a light", why: "MeshBasicMaterial shows up without one" },
    { when: "Nothing shows", pick: "Move the camera back, or camera.lookAt(0, 0, 0)" },
    { when: "It's stretched", pick: "Update camera.aspect, then updateProjectionMatrix()" },
    { when: "It's blurry", pick: "setPixelRatio" },
    { when: "A flat shape disappears from behind", pick: "side: THREE.DoubleSide" },
    { when: "A loaded model is missing", pick: "Check its size", why: "It may be tiny or huge" },
    { when: "It gets slower over time", pick: "Call dispose() on what you remove" },
  ]}
/>

While working, `scene.add(new THREE.AxesHelper(5))` draws the directions: red is x, green is y, blue is z.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which three things does every project need?", answer: "A scene, a camera and a renderer." },
    { ask: "What makes up a mesh?", answer: "A geometry (the shape) and a material (the surface)." },
    { ask: "Your object is pure black. What's the first thing to check?", answer: "Whether there's a light. Without one, a standard material is always black." },
    { ask: "Why multiply movement by the time since the last frame?", answer: "So it moves at the same speed on every screen." },
    { ask: "How do you turn something by 90 degrees?", answer: "Set its rotation to Math.PI / 2." },
  ]}
/>

## Extra Details

<details>
<summary>Let People Drag to Look Around</summary>

```js
import {
  OrbitControls,
} from "three/addons/controls/OrbitControls.js";

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;  // glides to a stop

// then, inside the animation loop:
controls.update();
```

</details>

<details>
<summary>Load a 3D Model</summary>

Use `.glb` files. They hold everything in one file.

```js
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const model = await new GLTFLoader().loadAsync("/models/fox.glb");
scene.add(model.scene);
```

</details>

<details>
<summary>Find Out What Was Clicked</summary>

Shoot an invisible line from the camera through the mouse, and see what it hits. This is called **raycasting**.

```js
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener("click", (event) => {
  // the raycaster wants -1 to 1, not pixels
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const [hit] = raycaster.intersectObjects(scene.children);
  if (hit) console.log("Clicked", hit.object);
});
```

This works when the picture fills the window. Otherwise, measure from the canvas.

</details>

<details>
<summary>Keeping It Fast</summary>

- **Share** geometries and materials between objects.
- **Thousands of the same thing** (grass, trees)? Use `InstancedMesh`, which draws them all in one go.
- **Don't make new objects inside the loop.** Make one `Vector3` outside and reuse it.
- **Free what you remove:** `geometry.dispose()`, `material.dispose()`, `texture.dispose()`.

</details>

<details>
<summary>With React</summary>

**React Three Fiber** lets you write the scene as components. **Drei** adds ready-made parts.

```jsx
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

function Cube() {
  const cube = useRef(null);
  useFrame((_, delta) => {
    cube.current.rotation.y += delta;
  });
  return (
    <mesh ref={cube}>
      <boxGeometry />
      <meshStandardMaterial color="seagreen" />
    </mesh>
  );
}

export default function App() {
  return (
    <Canvas camera={{ position: [0, 0, 5] }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 7]} intensity={3} />
      <Cube />
      <OrbitControls />
    </Canvas>
  );
}
```

</details>

<details>
<summary>Two Kinds of Camera, and WebGPU</summary>

- **PerspectiveCamera:** far things look smaller, like real life. The usual choice.
- **OrthographicCamera:** things stay the same size at any distance. For maps, plans and some games.
- **WebGPU** is the newer way for browsers to draw. Use `WebGPURenderer` from `three/webgpu`, which falls back to WebGL 2.
- **Older code** uses `THREE.Clock`. It's been replaced by `THREE.Timer`.

</details>

**Go deeper:** [Three.js docs](https://threejs.org/docs/), the free book [Discover three.js](https://discoverthreejs.com/), the paid course [Three.js Journey](https://threejs-journey.com/) and [React Three Fiber](https://r3f.docs.pmnd.rs/).
