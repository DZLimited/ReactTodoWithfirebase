// metro.config.js
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

const config = {
  resolver: {
    sourceExts: [
      ...defaultConfig.resolver.sourceExts,
      'cjs', // ✅ Firebase ke liye
    ],
  },
};

module.exports = mergeConfig(defaultConfig, config);