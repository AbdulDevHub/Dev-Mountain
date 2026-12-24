---
title: React Native with Expo
sidebar_label: React Native
description: "A React Native refresher in plain words: how it differs from the web, layout, lists, moving between screens, phone features and the app stores."
tags: [react-native, expo, mobile, react, cheatsheet]
---

import { Choose, Compare, Flow, Nest } from "@site/src/components/Diagrams"
import QuickCheck from "@site/src/components/QuickCheck"

React Native lets you make real iPhone and Android apps with [React](./react.md). You write `<Text>`, and each phone shows its own kind of text. **Expo** is the toolbox around it, so you rarely open Xcode or Android Studio.

Something looks wrong? Go to [When It Breaks](#7-when-it-breaks).

<Flow
  play
  caption="One codebase, two real apps."
  steps={[
    { title: "Write React", note: "View, Text, Pressable" },
    { title: "Test on your phone", note: "npx expo start" },
    { title: "Build in the cloud", note: "EAS Build. No Mac needed" },
    { title: "Send to the stores", note: "EAS Submit" },
  ]}
/>

## If You Only Remember Six Things

1. **There's no HTML.** Use `View` for boxes and `Text` for words.
2. **Every word goes inside `<Text>`,** or the app breaks.
3. **Things stack downwards** unless you say `flexDirection: "row"`.
4. **It's `onPress`,** not `onClick`.
5. **Long list? Use `FlatList`.** It only draws what's near the screen.
6. **Add phone packages with `npx expo install`,** so the versions match.

## 1. What Changes From the Web

<div className="lead">

Components, props, state and hooks all work the same. Only what you put on the screen is different.

</div>

<div className="stack">

| On the web | In React Native | Good to know |
|---|---|---|
| `<div>` | `<View>` | A box, and it can't hold bare words |
| `<p>`, `<h1>`, `<span>` | `<Text>` | You set the size yourself |
| `<img src>` | `<Image source>` | Images from the internet need a width and height |
| `<button onClick>` | `<Pressable onPress>` | Put a `<Text>` inside |
| `<input onChange>` | `<TextInput onChangeText>` | Gives you the text directly |
| A scrolling page | `<ScrollView>` | Screens don't scroll by themselves |
| `.map()` for a long list | `<FlatList>` | It only draws what's near the screen |
| CSS files | `StyleSheet.create` | `fontSize: 24`, with no `px` |

</div>

```tsx
// src/app/index.tsx
import { useState } from "react";
import {
  Pressable, StyleSheet, Text, TextInput, View,
} from "react-native";

export default function Home() {
  const [name, setName] = useState("");
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Hello, {name || "friend"}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
      />
      <Pressable onPress={() => setName("")}>
        <Text>Clear</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  title: { fontSize: 24, fontWeight: "bold" },
});
```

## 2. Layout

<div className="lead">

It's [flexbox](/resources/web-fundamentals/css-quick-reference), but it starts as a column instead of a row.

</div>

<Compare
  caption="So justifyContent moves things up and down, and alignItems moves them left and right."
  items={[
    { level: "ok", title: "On the web: a row", text: "[A] [B] [C]" },
    { level: "good", title: "On a phone: a column", text: "[A]\n[B]\n[C]" },
  ]}
/>

**Styles don't pass down,** so text doesn't pick up a colour from the `View` around it.

<div className="stack">

| You want to | Write |
|---|---|
| Fill the space (the outer box of a screen usually needs it) | `flex: 1` |
| Put things side by side | `flexDirection: "row"` |
| Use two styles at once | `style={[styles.box, isOn && styles.on]}` |
| Show your own image, which doesn't need a size | `source={require("../assets/logo.png")}` |
| Know the screen size | `useWindowDimensions()` |
| Stay clear of the notch | `SafeAreaView` from `react-native-safe-area-context` |

</div>

## 3. Long Lists

<div className="lead">

Use `FlatList` for anything long, because it only draws what's near the screen.

</div>

```tsx
// src/components/TaskList.tsx
import { FlatList, Text, View } from "react-native";

type Task = { id: string; title: string };

export function TaskList({ tasks }: { tasks: Task[] }) {
  return (
    <FlatList
      data={tasks}
      keyExtractor={(task) => task.id}
      renderItem={({ item }) => <Text>{item.title}</Text>}
      ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      ListEmptyComponent={<Text>Nothing here yet</Text>}
    />
  );
}
```

- **`ScrollView`** draws everything at once, so keep it for short screens.
- **Don't put a `FlatList` inside a vertical `ScrollView`,** because then it draws everything too.
- **`SectionList`** adds headings between groups.

## 4. Moving Between Screens

<div className="lead">

Expo Router turns files into screens, like [Next.js](/resources/frameworks-libraries/nextjs) does.

</div>

```text
src/app/
  _layout.tsx        the frame around the screens
  index.tsx          /
  about.tsx          /about
  post/[id].tsx      /post/42
  (tabs)/            groups screens without changing the address
```

```tsx
// src/app/_layout.tsx
import { Stack } from "expo-router";

export default function Layout() {
  return <Stack />;
}
```

<Nest
  caption="A Stack is a pile of cards. Opening a screen puts one on top, and going back takes it off."
  boxes={[
    { label: "Post 42", note: "on top: the one you see", on: true },
    { label: "Home", note: "waiting underneath" },
  ]}
/>

| Write | What it does |
|---|---|
| `router.push("/about")` | Puts a card on top |
| `router.replace("/about")` | Swaps the top card |
| `router.back()` | Takes the top card off |

```tsx
// src/app/links.tsx
import { Link, router } from "expo-router";
import { Pressable, Text, View } from "react-native";

export default function Links() {
  return (
    <View>
      <Link href="/post/42">Open post 42</Link>
      <Pressable onPress={() => router.back()}>
        <Text>Go back</Text>
      </Pressable>
    </View>
  );
}
```

To read the changing part of the address, use `useLocalSearchParams`:

```tsx
// src/app/post/[id].tsx
import { Stack, useLocalSearchParams } from "expo-router";
import { Text } from "react-native";

export default function Post() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <>
      <Stack.Screen options={{ title: `Post ${id}` }} />
      <Text>Post {id}</Text>
    </>
  );
}
```

## 5. Using the Phone

<div className="lead">

Always **ask first**, and plan for "no".

</div>

```tsx
// src/lib/position.ts
import * as Location from "expo-location";

export async function getPosition() {
  const { granted } =
    await Location.requestForegroundPermissionsAsync();
  if (!granted) return null;    // they said no
  const position = await Location.getCurrentPositionAsync({});
  return position.coords;       // latitude, longitude
}
```

<div className="stack">

| I need | Package |
|---|---|
| Camera or barcodes | `expo-camera` |
| Where they are | `expo-location` |
| Photos | `expo-image-picker` |
| Notifications | `expo-notifications` |
| Files | `expo-file-system` |
| A small buzz | `expo-haptics` |
| To save a password or token | `expo-secure-store` |
| To save anything else small | `@react-native-async-storage/async-storage` |

</div>

## 6. Expo Go or Your Own Build?

<div className="lead">

Start with Expo Go, and make your own build when it can't do what you need.

</div>

<Choose
  caption="What are you doing?"
  rows={[
    { when: "Learning, or trying an idea", pick: "Expo Go", why: "A ready-made app. Scan the code and go" },
    { when: "A package isn't in Expo Go", pick: "Development build", why: "Your own version of Expo Go" },
    { when: "A real app you'll publish", pick: "Development build" },
  ]}
/>

On an iPhone, Expo Go can take extra steps. Check the [setup guide](https://docs.expo.dev/get-started/set-up-your-environment/).

## 7. When It Breaks

<div className="lead">

Look for what you see on the left, and try the fix on the right.

</div>

<Choose
  caption="Match the symptom."
  rows={[
    { when: "\"Text strings must be rendered within a <Text>\"", pick: "Wrap the words in <Text>", why: "{count && ...} can cause it too, by showing a 0" },
    { when: "The screen is empty", pick: "Add flex: 1 to the outer box" },
    { when: "An image doesn't show", pick: "Give it a width and height" },
    { when: "Phone can't reach your computer", pick: "Use the same Wi-Fi", why: "Or npx expo start --tunnel" },
    { when: "Android emulator can't reach localhost", pick: "Use 10.0.2.2" },
    { when: "Strange version errors", pick: "npx expo-doctor" },
    { when: "Old code keeps running", pick: "npx expo start --clear" },
    { when: "A web package fails", pick: "Find a React Native one", why: "There's no page or document here" },
  ]}
/>

Press `j` in the terminal to open the debugger, or `m` for the menu on the phone.

## Quick Check

Try to answer each one from memory before you look.

<QuickCheck
  questions={[
    { ask: "Which two components replace div and p?", answer: "View and Text." },
    { ask: "Your three boxes stack downwards. How do you put them side by side?", answer: "flexDirection: \"row\" on the box around them." },
    { ask: "Why use FlatList for 1,000 items?", answer: "It only draws the ones near the screen. ScrollView draws all of them." },
    { ask: "When do you need a development build?", answer: "When a package isn't in Expo Go, or for a real app." },
    { ask: "Can you build an iPhone app without a Mac?", answer: "Yes, because EAS builds it in the cloud. You still need a paid Apple Developer account to publish it." },
  ]}
/>

## Extra Details

<details>
<summary>Starting a Project</summary>

```bash
npx create-expo-app@latest my-app
cd my-app
npx expo start
```

Press `a` for Android, `i` for the iPhone simulator (Mac only) or `w` for the web, or scan the code with your phone.

`npm run reset-project` moves the demo code to `example/` and gives you an empty `src/app/`. Older projects keep their screens in `app/` instead.

</details>

<details>
<summary>Going to the App Stores</summary>

**EAS** is Expo's cloud service. It builds the app, so you don't need a Mac.

```bash
npm install -g eas-cli
eas login
eas build:configure             # makes eas.json
eas build --platform android --profile production
eas submit --platform android   # send it to Google Play
```

Use `--platform ios` for Apple. Apple charges every year, and Google charges once. The free EAS plan limits how many builds you get.

- **Profiles** in `eas.json`: `development` for you, `preview` for testers, `production` for the store.
- **`eas update`** sends small JavaScript fixes without a new store review.

To make a development build:

```bash
npx expo install expo-dev-client
eas build --profile development --platform android
```

</details>

<details>
<summary>Different Code for Each Phone</summary>

```tsx
// src/components/box.ts
import { Platform, StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  box: {
    padding: Platform.OS === "ios" ? 20 : 12,
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
  },
});
```

For bigger differences, make `Button.ios.tsx` and `Button.android.tsx`, then import `./Button`. The right one is picked for you.

Older code sets shadows twice: `shadowOpacity` and friends for iPhone, and `elevation` for Android.

</details>

**Go deeper:** [Expo docs](https://docs.expo.dev/), [Expo Router](https://docs.expo.dev/router/introduction/), [React Native components](https://reactnative.dev/docs/components-and-apis) and [EAS Build](https://docs.expo.dev/build/introduction/). For Apple only, see [Swift](../programming-languages/swift.md).
