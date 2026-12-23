# UI Rules

> Purpose: how Dev Mountain's UI should look and behave, so new pages and components stay consistent with the "Relief Map" direction built on 2026-12-22.
> Tokens live in `context/UI_TOKENS.md`; this file covers register, patterns and exceptions.
> Update it when a pattern is added or a rule changes.

- **Register**: docs site (product rules, reading first) with a brand-register homepage.
- **Scene**: a developer skimming for a command between tasks, usually in daylight at a desk; light theme by default, dark follows the system setting.
- **Signature element**: the mountain. A 3D relief map in the Swiss style: warm sun, violet shade, contour lines, one yellow trail per valley, one marker per page. Day is an alpine morning; night is lantern light. The same map appears flat (contour lines) in page headers and as the skyline above the footer.
- **Yellow means "here"**: trail signs, the current page or section marker, the selected tab, the search button. Green is for links and ordinary buttons. Do not use yellow as decoration.
- **Homepage**: title behind the summit, one line of text, search with suggestions that point to the page on the map, the valley bar. Scrolling walks round the mountain, one panel per valley, then "Try It Here" with real demos from the pages. Everything comes from `sidebars-resources.ts`; never hard-code counts.
- **The map is a bonus, never the only way**: every page is also a normal link in the lists, the map is hidden from screen readers, and it must still work without WebGL2 and with reduced motion (the camera cuts instead of gliding).
- **Reading pages**: calm. Title band with a "you are here" map, then plain content. The contents list is a dashed trail with a yellow marker; the sidebar marks the current page the same way.
- **Visuals in resource pages**: when text describes a sequence, a loop, an amount, a choice or a comparison, use `src/components/Diagrams` and cut the text it replaces: `Flow` (steps, optional loop), `Bars` (amounts to scale), `Choose` (which one do I pick), `Tiers` (good to bad ranges), `Compare` (before/after), `WordMap` (similar meanings), `Cells` (a list changing step by step), `Nodes` (trees, graphs, linked lists), `Growth` (Big-O curves), `Nest` (boxes inside boxes), `Swatches` (coloured labels). Sample page: `resources/ai-systems/ai-factory-infrastructure.md`.
- **Interactive pieces in resource pages** (Abdul, 2026-12-22): `StepPlayer` (Back/Next/Play through frames with the matching code line lit; `SortPlayer` and `AlgoPlayer` build on it), `Playground` (`RegexTester`, `BigOSlider`, `ModelFit`, `JoinPicker`, `FlexPlayground`, `ArrayMethods`, `StateDemo`, `KeysDemo`, `StoreDemo`, `EaseDemo`, `TimelineDemo`, `SceneDemo`, `RequestTrip`, `BugHunt`, `ContrastChecker`, `SharePreview`, `PipeDemo`, `ChmodBuilder`, `PowerCommand`, `GitTrip`, `UndoPicker`, `VimPicker`, `CommitBuilder`, `FileModeDemo`, `LocationPicker`, `PipelineDemo`, `GlassDemo`, `SnapDemo`, `InjectionDemo`: change something, see the result) and `QuickCheck` (questions with hidden answers, near the end of a page). Use them where something moves or changes; keep comparisons and "which one" lists static. Key points must be readable without clicking, and everything must work from the keyboard.
- **Lists over cards**: topics are a divided list with counts, not a grid of icon cards.
- **States**: every link/control has hover (colour to accent), visible `:focus-visible` ring (3px accent, 2px offset) and a 44px target (40px at least for rows in a dense list).
- **Mascot and tagline**: no T-Rex in the brand. Tagline is "A developer handbook you can climb" (config, README, social card). The homepage h1 is "Dev Mountain".
- **Brand name**: always "Dev Mountain" (two words, no hyphen) in UI copy.
