// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ensure expo-router's require.context is transformed by babel and Metro
config.transformer.transformIgnorePatterns = [
  'node_modules/(?!(__expo__|expo-router|react-native|@expo|@react-native|@react-navigation)/)',
];

module.exports = config;
