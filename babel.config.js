/** NativeWind 4 sets up ImageBackground, which React Native has deprecated and the app doesn't use. */
const withoutImageBackground = () => ({
  visitor: {
    MemberExpression(path) {
      if (path.node.property.name === "ImageBackground") path.getStatementParent().remove();
    },
  },
});

module.exports = function (api) {
  api.cache(true);
  return {
    presets: [["babel-preset-expo", { jsxImportSource: "nativewind" }], "nativewind/babel"],
    overrides: [
      {
        // A function, because Expo also reads this file with no file name, where a plain pattern is an error
        test: (file) => /react-native-css-interop.dist.runtime.components\.js$/.test(file),
        plugins: [withoutImageBackground],
      },
    ],
  };
};
