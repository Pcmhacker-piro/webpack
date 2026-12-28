const path = require("node:path");
const webpack = require("webpack");

module.exports = {
  mode: "production",
  entry: {
    first: "./src/first.js",
    second: "./src/second.js"
  },
  experiments: { css: true },
  output: {
    path: path.join(__dirname, "dist"),
    clean: true,
    cssFilename: "[contenthash].css"
  },
  plugins: [new webpack.ManifestPlugin()]
};
