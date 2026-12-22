---
title: React Native with Expo
sidebar_label: React Native
description: "React Native cheatsheet using Expo: setup, core components, Expo Router, lists, device APIs, EAS Build and Submit, debugging and common gotchas."
tags: [react-native, expo, mobile, react, cheatsheet]
---

React Native lets you build real iOS and Android apps with React and JavaScript or TypeScript. **Expo** is the recommended way to start: it wraps the native tooling so you rarely touch Xcode or Android Studio.

:::tip Related
React Native builds on React. See [React](./react.md) for components, hooks and state.
:::

## React Native vs React Web

You keep React (components, props, state, hooks). What changes is what you render.

| React web | React Native | Notes |
| --- | --- | --- |
| `<div>` | `<View>` | Container, a flex box |
| `<p>`, `<span>`, `<h1>` | `<Text>` | All text must live inside `<Text>` |
| `<img>` | `<Image>` | Needs `source`, not `src` |
| `<button>` | `<Pressable>` / `<Button>` | `onPress`, not `onClick` |
| `<input>` | `<TextInput>` | `onChangeText` gives the string directly |
| `<ul>` + `map` | `<FlatList>` | Virtualized, only renders visible rows |
| CSS files | `StyleSheet.create` | JS objects, camelCase keys |

- There is **no DOM**: no `document`, no `window`, no HTML tags, no CSS selectors.
- Layout uses **flexbox**, and `flexDirection` defaults to `column` (web defaults to `row`).
- Sizes are unitless numbers (density-independent pixels), not `px` or `rem`.
- Styles do not cascade. Text styles do not inherit from a parent `View`.

## Create a Project

```bash
npx create-expo-app@latest my-app
cd my-app
npx expo start
```

- The default template includes TypeScript and **Expo Router**.
- Press `i` (iOS simulator), `a` (Android emulator) or `w` (web) in the terminal, or scan the QR code with a phone.
- `npm run reset-project` in the default template moves the demo code to `app-example/` and gives you a blank `app/`.

### Expo Go vs Development Builds

| | Expo Go | Development build |
| --- | --- | --- |
| What it is | Prebuilt sandbox app from the store | Your own app with `expo-dev-client` |
| Setup | Install and scan the QR code | Build once with EAS or locally |
| Custom native code | No, only bundled Expo modules | Yes, any native library |
| Best for | Learning, quick prototypes | Real projects, anything beyond the Expo Go set |

```bash
npx expo install expo-dev-client
eas build --profile development --platform android
```

Start in Expo Go. Switch to a development build when a library needs native code that Expo Go does not include.

## Project Structure

```text
my-app/
  app/                 routes (Expo Router)
    _layout.tsx        root layout
    index.tsx          the "/" screen
  assets/              images and fonts
  components/          shared UI
  app.json             app name, icons, permissions
  eas.json             EAS build profiles
```

## Core Components

```tsx
import { useState } from "react";
import { View, Text, Image, Pressable, TextInput, ScrollView } from "react-native";

export default function Card() {
  const [name, setName] = useState("");
  return (
    <View style={{ padding: 16 }}>
      <Image source={{ uri: "https://example.com/a.png" }} style={{ width: 80, height: 80 }} />
      <Text>Hello, {name || "friend"}</Text>
      <TextInput value={name} onChangeText={setName} placeholder="Your name" />
      <Pressable onPress={() => alert("Hi")}>
        <Text>Tap me</Text>
      </Pressable>
    </View>
  );
}
```

- Local images: `source={require("../assets/logo.png")}`.
- `ScrollView` renders all children at once. Use it only for short content.
- `SafeAreaView` (from `react-native-safe-area-context`) keeps content out of notches and status bars.
- `ActivityIndicator` is the built-in spinner.

## Styling

```tsx
import { StyleSheet, View, Text } from "react-native";

export default function Box() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", color: "#222" },
});
```

- `flex: 1` means "fill the available space". A screen root usually needs it.
- Main axis is vertical by default, so `justifyContent` runs top to bottom and `alignItems` runs left to right.
- Combine styles with an array: `style={[styles.a, isOn && styles.b]}`.
- Use `Dimensions` or `useWindowDimensions()` for screen size.
- Shadows differ by platform: `shadow*` props on iOS, `elevation` on Android.

## Lists

```tsx
import { FlatList, Text, View } from "react-native";

<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <Text>{item.title}</Text>}
  ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
  ListEmptyComponent={<Text>Nothing here</Text>}
  onEndReached={loadMore}
/>
```

- Always give `keyExtractor` (or a `key` on items) a stable id.
- `FlatList` is virtualized, so long lists stay fast. Do not nest it inside a vertical `ScrollView`.
- `SectionList` is the same idea with grouped headers.
- Add `refreshing` and `onRefresh` for pull to refresh.

## Navigation with Expo Router

Expo Router maps files in `app/` to screens, like Next.js.

```text
app/
  _layout.tsx          Stack or Tabs wrapper
  index.tsx            /
  about.tsx            /about
  post/[id].tsx        /post/123 (dynamic)
  (tabs)/
    _layout.tsx        tab bar
    home.tsx
    settings.tsx
```

```tsx
// app/_layout.tsx
import { Stack } from "expo-router";
export default function Layout() {
  return <Stack />;
}
```

```tsx
// app/index.tsx
import { Pressable, Text } from "react-native";
import { Link, router } from "expo-router";

export default function Home() {
  return (
    <>
      <Link href="/about">About</Link>
      <Link href="/post/42">Post 42</Link>
      <Pressable onPress={() => router.push("/about")}><Text>Go</Text></Pressable>
    </>
  );
}
```

```tsx
// app/post/[id].tsx
import { useLocalSearchParams } from "expo-router";

export default function Post() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Text>Post {id}</Text>;
}
```

- Folders in parentheses like `(tabs)` group routes without adding to the URL.
- `router.push`, `router.replace` and `router.back()` navigate in code.
- Set screen titles with `<Stack.Screen options={{ title: "About" }} />`.

## Platform-Specific Code

```tsx
import { Platform, StyleSheet } from "react-native";

const styles = StyleSheet.create({
  box: {
    padding: Platform.OS === "ios" ? 20 : 12,
    ...Platform.select({ ios: { shadowOpacity: 0.2 }, android: { elevation: 4 } }),
  },
});
```

- File extensions pick the file per platform: `Button.ios.tsx`, `Button.android.tsx`, `Button.web.tsx`. Import it as `./Button`.
- `Platform.OS` is `"ios"`, `"android"` or `"web"`.

## Device APIs

Install Expo modules with `npx expo install` so versions match your SDK.

```bash
npx expo install expo-camera expo-location expo-image-picker expo-secure-store
```

| Need | Module |
| --- | --- |
| Camera, barcode scan | `expo-camera` |
| GPS location | `expo-location` |
| Photos and gallery | `expo-image-picker` |
| Encrypted key-value storage | `expo-secure-store` |
| Push notifications | `expo-notifications` |
| Haptics | `expo-haptics` |
| Files | `expo-file-system` |
| Fast images | `expo-image` |

```tsx
import * as Location from "expo-location";

async function getPosition() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return;
  const pos = await Location.getCurrentPositionAsync({});
  console.log(pos.coords.latitude, pos.coords.longitude);
}
```

- Always **ask for permission** first and handle a "denied" answer.
- Use `@react-native-async-storage/async-storage` for simple non-secret storage.

## EAS Build and Submit

**EAS** (Expo Application Services) builds and ships your app in the cloud.

```bash
npm install -g eas-cli
eas login
eas build:configure                      # creates eas.json
eas build --platform android --profile production
eas build --platform ios --profile production
eas submit --platform ios                # upload to App Store Connect
eas submit --platform android            # upload to Google Play
```

- **iOS builds work without a Mac.** EAS compiles on cloud Macs. You still need a paid Apple Developer account to sign and submit.
- Google Play needs a one-time developer fee. Apple charges a yearly fee.
- Profiles in `eas.json`: `development`, `preview` (share an installable test build), `production`.
- `eas update` pushes JavaScript-only fixes over the air without a new store review.
- The free EAS plan has a monthly build limit.

## Debugging

- Press `j` in the Expo terminal to open the debugger (React Native DevTools).
- Press `m` to open the dev menu, or shake the device.
- `console.log` output shows in the terminal and DevTools.
- You do not need a separate debugger app: the built-in DevTools cover components, network and profiling.
- `npx expo-doctor` checks for version mismatches and config problems.
- `npx expo start --clear` clears the Metro bundler cache.

## Common Gotchas

- **Text outside `<Text>`** crashes the app with a "Text strings must be rendered within a `<Text>`" error. Wrap every string.
- **No `onClick`**. Use `onPress` on `Pressable`.
- **Layout flipped**: remember the default is `column`, not `row`.
- **Nothing shows**: the parent needs `flex: 1` or a fixed height.
- **Version mismatch**: use `npx expo install <pkg>` instead of `npm install` for Expo modules.
- **Works in Expo Go, fails in release**: a library may need a development build or config plugin.
- **Phone cannot reach the dev server**: phone and computer must share one Wi-Fi network, or run `npx expo start --tunnel`.
- **Android emulator and localhost**: use `10.0.2.2` instead of `localhost` for a server on your computer.
- **Web libraries**: anything that touches the DOM (jQuery, most chart libraries) will not work.
- **Images**: remote images need explicit `width` and `height`.

### Learn More

- [Expo Docs](https://docs.expo.dev/)
- [Expo Router Introduction](https://docs.expo.dev/router/introduction/)
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [EAS Submit](https://docs.expo.dev/submit/introduction/)
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [React Native Core Components](https://reactnative.dev/docs/components-and-apis)
- [Expo SDK Reference](https://docs.expo.dev/versions/latest/)
