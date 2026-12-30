const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Allow importing Drizzle migration files (.sql) directly in the bundle.
config.resolver.sourceExts.push('sql');

module.exports = config;
