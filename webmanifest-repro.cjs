// Run in a fresh folder with webpack installed: node webmanifest-repro.cjs
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const webpack = require("webpack");

const context = fs.mkdtempSync(path.join(__dirname, "manifest-case-"));
const output = path.join(context, "dist");
const write = (name, value) =>
	fs.writeFileSync(path.join(context, name), value);
write("index.js", 'import page from "./page.html"; console.log(page);');
write(
	"page.html",
	'<!doctype html><html><head><link rel="manifest" href="./app.webmanifest"></head><body></body></html>'
);
write(
	"app.webmanifest",
	JSON.stringify({
		name: "Example",
		icons: [{ src: "./icon.svg", type: "image/svg+xml", sizes: "any" }]
	})
);

function build(color) {
	write(
		"icon.svg",
		`<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect width="32" height="32" fill="${color}"/></svg>`
	);
	return new Promise((resolve, reject) => {
		webpack(
			{
				mode: "production",
				context,
				entry: "./index.js",
				cache: false,
				experiments: { html: true },
				module: {
					rules: [
						{
							test: /\.svg$/,
							type: "asset/resource",
							generator: { filename: "[contenthash][ext]" }
						}
					]
				},
				output: {
					path: output,
					clean: true,
					assetModuleFilename: "[name][ext]"
				}
			},
			(err, stats) => {
				if (err) return reject(err);
				if (stats.hasErrors())
					return reject(
						new Error(stats.toString({ all: false, errors: true }))
					);
				const manifest = JSON.parse(
					fs.readFileSync(path.join(output, "app.webmanifest"), "utf8")
				);
				const icon = manifest.icons[0].src;
				const exists = fs.existsSync(path.join(output, icon));
				const info = stats.compilation.getAsset("app.webmanifest").info;
				console.log({
					color,
					immutable: info.immutable,
					icon,
					exists,
					files: fs.readdirSync(output)
				});
				resolve({ icon, exists });
			}
		);
	});
}

(async () => {
	console.log("webpack", webpack.version, "Node", process.version, output);
	const first = await build("red");
	if (!first.exists)
		throw new Error("First build did not produce the expected icon");
	const second = await build("blue");
	if (!second.exists || second.icon === first.icon) {
		throw new Error(
			"The second build left a stale icon URL in app.webmanifest"
		);
	}
	console.log("PASS: the manifest references the new icon");
})().catch((error) => {
	console.error(error.message);
	process.exitCode = 1;
});
