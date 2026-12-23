# UI Rules

> Purpose: how Dev Mountain's UI should look and behave, so new pages and components stay consistent with the "Contour Map" direction chosen on 2026-11-17.
> Tokens live in `context/UI_TOKENS.md`; this file covers register, patterns and exceptions.
> Update it when a pattern is added or a rule changes.

- **Register**: docs site (product rules, reading first) with a brand-register homepage.
- **Scene**: a developer skimming for a command between tasks, usually in daylight at a desk; light theme by default, dark follows the system setting.
- **Signature element**: topographic contour lines with a summit marker in the homepage hero (also on the social card). Use it only there; docs pages stay plain.
- **Homepage**: hero (headline, lede, real search form posting to `/search?q=`, one solid CTA), then "Pick a Valley": one row per valley (name and description on the left, its categories with counts on the right). It is generated from `sidebars-resources.ts` by `src/components/TrailIndex` (`useValleys`), so new valleys, categories and pages appear automatically; never hard-code counts.
- **Visuals in resource pages**: when text describes a sequence, a loop, an amount, a choice or a comparison, use `src/components/Diagrams` and cut the text it replaces: `Flow` (steps, optional loop), `Bars` (amounts to scale), `Choose` (which one do I pick), `Tiers` (good to bad ranges), `Compare` (before/after), `WordMap` (similar meanings), `Cells` (a list changing step by step), `Nodes` (trees, graphs, linked lists), `Growth` (Big-O curves), `Nest` (boxes inside boxes), `Swatches` (coloured labels). Sample page: `resources/ai-systems/ai-factory-infrastructure.md`.
- **Interactive pieces in resource pages** (Abdul, 2026-12-22): `StepPlayer` (Back/Next/Play through frames with the matching code line lit; `SortPlayer` and `AlgoPlayer` build on it), `Playground` (`RegexTester`, `BigOSlider`, `ModelFit`, `JoinPicker`, `FlexPlayground`, `ArrayMethods`, `StateDemo`, `KeysDemo`, `StoreDemo`, `EaseDemo`, `TimelineDemo`, `SceneDemo`, `RequestTrip`, `BugHunt`, `ContrastChecker`, `SharePreview`, `PipeDemo`, `ChmodBuilder`, `PowerCommand`, `GitTrip`, `UndoPicker`, `VimPicker`, `CommitBuilder`, `FileModeDemo`, `LocationPicker`, `PipelineDemo`, `GlassDemo`, `SnapDemo`, `InjectionDemo`: change something, see the result) and `QuickCheck` (questions with hidden answers, near the end of a page). Use them where something moves or changes; keep comparisons and "which one" lists static. Key points must be readable without clicking, and everything must work from the keyboard.
- **Lists over cards**: topics are a divided list with counts, not a grid of icon cards.
- **States**: every link/control has hover (colour to accent), visible `:focus-visible` ring (2px accent, 2px offset) and a 48px minimum target.
- **Mascot and tagline**: no T-Rex in the brand. Tagline is "A developer handbook you can climb" (config, README, homepage h1, social card).
- **Brand name**: always "Dev Mountain" (two words, no hyphen) in UI copy.
