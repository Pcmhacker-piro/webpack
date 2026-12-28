const fs = require("node:fs");
const path = require("node:path");
const webpack = require("webpack");
const config = require("./webpack.config.cjs");

if (process.argv.includes("--control")) {
  config.output.cssFilename = "[name].[contenthash].css";
}

console.log("webpack", webpack.version, "using", config.output.cssFilename);
webpack(config, (error, stats) => {
  if (error) throw error;
  if (stats.hasErrors()) throw new Error(stats.toString({ all: false, errors: true }));
  const report = stats.toJson({ all: false, errorsCount: true, warningsCount: true });
  console.log("Build:", report.errorsCount, "errors,", report.warningsCount, "warnings");
  const file = path.join(config.output.path, "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  console.log(JSON.stringify(manifest, null, 2));

  for (const [entry, { imports }] of Object.entries(manifest.entrypoints)) {
    for (const key of imports) {
      if (!Object.hasOwn(manifest.assets, key)) {
        console.error(`FAIL: entrypoints.${entry}.imports references missing assets["${key}"]`);
        process.exitCode = 1;
      }
    }
  }
  if (!process.exitCode) console.log("PASS: every entrypoint import resolves in assets.");
});
