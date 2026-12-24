---
id: chainner-batch-upscaling
title: Image Upscaling & Enhancement with chaiNNer
sidebar_label: chaiNNer & PyTorch Guide
description: How to make a whole folder of pictures bigger and sharper with chaiNNer, which model to pick, and what to do when it runs out of memory.
tags: [chainner, ai-upscaling, pytorch, dat-model, image-processing]
---

import { Choose, Compare, Flow, Tiers } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

chaiNNer makes pictures bigger and sharper, a whole folder at a time. You build it like toy train tracks: each box does one job, and you join them with lines.

<Flow
  steps={[
    { title: "Load Images", note: "A folder of small pictures" },
    { title: "Upscale Image", note: "The AI model redraws each one bigger" },
    { title: "Save Image", note: "Into another folder" },
  ]}
  caption="The whole idea. A Load Model box plugs into the middle one"
/>

## If You Only Remember Four Things

1. **The model does the work.** chaiNNer only runs it, so picking the right one matters most.
2. **It guesses the missing detail.** It looks sharp, but it's invented. Don't trust it for faces or text that matter.
3. **Out of memory?** Choose a smaller tile size.
4. **Try one picture first**, then do the folder.

## 1. Set It Up

<div className="lead">

You need three things: the app, an engine that runs the models, and one model.

</div>

1. Install [chaiNNer](https://github.com/chaiNNer-org/chaiNNer/releases).
2. Open the **Dependency Manager** at the top right, and install **PyTorch**. That's the engine that runs the models.
3. Download a model, such as [4x-Nomos8kDAT](https://openmodeldb.info/models/4x-Nomos8kDAT). It's a `.pth` file.

**No Nvidia graphics card?** On Windows, install **NCNN** instead and use models made for it. PyTorch would run on your processor, which is very slow.

## 2. Upscale a Folder

<div className="lead">

Four boxes and four lines do the whole job.

</div>

Add these four boxes by searching for their names:

| Box | Set |
| --- | --- |
| **Load Model** (PyTorch) | Your `.pth` file |
| **Load Images** | The folder of small pictures |
| **Upscale Image** (PyTorch) | Leave tile size on Auto |
| **Save Image** | A different, empty folder |

Then join them:

1. Load Model → the **Model** input of Upscale Image
2. Load Images → the **Image** input of Upscale Image
3. Upscale Image → the **Image** input of Save Image
4. Load Images **Name** → the **Image Name** input of Save Image

**Don't skip the last one.** Without it, every picture gets the same name and replaces the one before.

Press the green **Run** button at the top.

## 3. Which Model?

<div className="lead">

Pick by the state of your pictures: clean ones and damaged ones need different models.

</div>

<Choose
  rows={[
    { when: "Good photos that are too small", pick: "DAT", why: "Such as 4x-Nomos8kDAT. Fine detail, but slow" },
    { when: "Blurry pictures saved from the web", pick: "Real-ESRGAN", why: "Made to clean up JPEG blocks and noise" },
    { when: "The best quality, however long it takes", pick: "HAT or SwinIR", why: "Needs a lot of memory" },
    { when: "A weak graphics card, or video", pick: "Compact", why: "Small and fast" },
    { when: "Not sure", pick: "Compare them", why: "OpenModelDB shows before and after pictures" },
  ]}
  caption="What are your pictures like?"
/>

Find models at [OpenModelDB](https://openmodeldb.info/). The `4x` in a name means four times wider and four times taller.

<details>
<summary>File Types: .pth, .safetensors and .onnx</summary>

<div className="stack">

| File | What it is |
| --- | --- |
| `.pth` | The usual one, for PyTorch. It can hide harmful code, so only download from places you trust |
| `.safetensors` | The same thing in a safer wrapper that can't run code. Pick this when there's a choice |
| `.onnx` | Works with other engines too |

</div>

</details>

## 4. Tile Size

<div className="lead">

A big picture may not fit in your graphics card's memory (VRAM), so chaiNNer cuts it into tiles, does them one by one and joins them again.

</div>

**Start with Auto.** If it runs out of memory, choose a size yourself:

<Tiers
  tiers={[
    { range: "4 to 6 GB", title: "256", level: "warn" },
    { range: "8 to 12 GB", title: "512", level: "ok" },
    { range: "16 GB or more", title: "1024", level: "good" },
  ]}
  caption="Rough starting points for each amount of VRAM. DAT models may need smaller tiles"
/>

Bigger tiles look better, because the model sees more of the picture at once.

## 5. Two Useful Extras

<div className="lead">

Clean up a noisy picture before you enlarge it, and fix faces after.

</div>

**Clean it first.** Upscaling a noisy picture makes the noise bigger too. Put a clean-up model before the main one. These have `1x` in the name, because they don't change the size.

<Compare
  items={[
    { title: "Straight to 4x", text: "Noisy picture → 4x model", note: "Big and noisy", level: "bad" },
    { title: "Clean, then 4x", text: "Noisy picture → 1x clean-up → 4x model", note: "Big and clean", level: "good" },
  ]}
  caption="Fix the picture before you enlarge it"
/>

**Fix faces.** Add a second **Load Model** box with a face model, such as GFPGAN or CodeFormer, and an **Upscale Face** box. Then:

1. Plug the face model into its **Model** input.
2. Plug the **original** picture into its **Image** input.
3. Plug the upscaled picture into **Upscaled Background**.
4. Plug its result into **Save Image**, in place of the upscaled picture.
5. Set **Output Scale** to the same number as your model, such as 4.

It redraws the faces and puts them back. They can end up looking like someone else.

## 6. When It Breaks

<div className="lead">

Running out of memory is the usual problem, and a smaller tile size fixes it.

</div>

<Choose
  rows={[
    { when: "Out of memory", pick: "Use a smaller tile size", why: "And close games and other heavy apps" },
    { when: "You can see a grid", pick: "Use a bigger tile size" },
    { when: "Load Model shows a warning", pick: "Reinstall PyTorch", why: "In the Dependency Manager, then restart" },
    { when: "Only one picture was saved", pick: "Connect Name to Image Name" },
    { when: "All-black pictures with NCNN", pick: "Use a smaller tile size", why: "It ran out of memory" },
  ]}
  caption="What went wrong?"
/>

## 7. Or Use Something Simpler

<div className="lead">

For a few pictures, Upscayl does it in one click.

</div>

<div className="stack">

| App | Good for |
| --- | --- |
| **[Upscayl](https://upscayl.org/)** | One click, no boxes. Free. Start here for a few pictures |
| **[QualityScaler](https://github.com/Djdefrag/QualityScaler)** | A simple Windows app that also does video |
| **[ComfyUI](https://github.com/Comfy-Org/ComfyUI)** | Boxes and lines too, but for making AI pictures as well |
| **[Topaz Gigapixel](https://www.topazlabs.com/topaz-gigapixel)** | Paid, for photographers |

</div>

## Quick Check

<QuickCheck
  questions={[
    { ask: "It stops with an out of memory error. What do you change?", answer: "The tile size on Upscale Image. Go smaller, such as from 512 to 256." },
    { ask: "You ran 50 pictures and got one file. Why?", answer: "They all had the same name. Connect Name from Load Images to Image Name on Save Image." },
    { ask: "Can upscaling make a blurry number plate readable?", answer: "Not reliably. The model invents detail that looks right, so the numbers could be wrong." },
    { ask: "Your pictures are noisy. What goes before the 4x model?", answer: "A 1x clean-up model, so the noise doesn't get enlarged." },
  ]}
/>
