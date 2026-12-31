const fs = require("node:fs");
const path = require("node:path");
const webpack = require("webpack");

const outputPath = path.join(__dirname, "dist");
const config = {
  mode: process.argv[2],
  target: "node",
  entry: { hello: "./cli.js", greet: "./cli.js" },
  output: { path: outputPath, filename: "[contenthash].js", clean: true },
  plugins: [
    new webpack.BannerPlugin({ banner: "#!/usr/bin/env node", raw: true })
  ]
};

webpack(config, (error, stats) => {
  if (error) throw error;
  if (stats.hasErrors()) {
    console.error(stats.toString("errors-only"));
    process.exitCode = 1;
    return;
  }

  for (const chunk of stats.compilation.chunks) {
    console.log(chunk.name, [...chunk.files]);
  }
  for (const name of fs.readdirSync(outputPath).filter(file => file.endsWith(".js"))) {
    const file = path.join(outputPath, name);
    console.log(fs.readFileSync(file, "utf8").split("\n").slice(0, 2).join("\n"));
    require(file);
  }
});
