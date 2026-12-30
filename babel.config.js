module.exports = function (api) {
  api.cache(true);

  return {
    presets: ['babel-preset-expo'],
    // Inline .sql files as strings so Drizzle migrations ship inside the bundle.
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
