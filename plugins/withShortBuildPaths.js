const { withGradleProperties } = require("expo/config-plugins");

const KEY = "expo.android.cmakeObjectPathMax";

/** Lets CMake shorten its paths, as it does by default: past 260 characters, Windows stops the build. */
module.exports = (config) =>
  withGradleProperties(config, (config) => {
    config.modResults = config.modResults.filter((item) => item.key !== KEY);
    config.modResults.push({ type: "property", key: KEY, value: "0" });
    return config;
  });
