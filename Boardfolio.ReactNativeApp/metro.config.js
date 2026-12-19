const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push("wasm");

config.server.unstable_middleware = [
  ...config.server.unstable_middleware,

  (_request, response, next) => {
    response.setHeader(
      "Cross-Origin-Embedder-Policy",
      "credentialless",
    );

    response.setHeader(
      "Cross-Origin-Opener-Policy",
      "same-origin",
    );

    next();
  },
];

module.exports = config;