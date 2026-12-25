import '@expo/metro-runtime';
import React from 'react';
import { ExpoRoot } from 'expo-router';
import { Head } from 'expo-router/build/head';
import { renderRootComponent } from 'expo-router/build/renderRootComponent';

// Recursively load all routes in ./src/app matching Expo Router specifications
// @ts-ignore
const ctx = require.context(
  './src/app',
  true,
  /^(?:\.\/)(?!(?:(?:(?:.*\+api)|(?:\+html)))\.[tj]sx?$).*\.[tj]sx?$/
);

export function App() {
  return (
    <Head.Provider>
      <ExpoRoot context={ctx} />
    </Head.Provider>
  );
}

renderRootComponent(App);
