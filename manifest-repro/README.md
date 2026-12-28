# webpack ManifestPlugin drops a shared CSS reference

Two distinct JavaScript entries import the same stylesheet. Webpack's built-in `ManifestPlugin` writes an import for each entry, but only the first entry has a CSS asset in `manifest.json`.

## Reproduce

Use Node.js 22 and npm. The project pins webpack to 5.114.4. It uses webpack's Node API and built-in CSS support.

```sh
npm install
npm test
```

The webpack build succeeds. The check reads `dist/manifest.json`, follows every entrypoint import and exits with code 1 on a missing key.

```text
FAIL: entrypoints.second.imports references missing assets["second.css"]
```

Inspect `dist/manifest.json` before running the control. Both commands rebuild the project's `dist/` folder.

## Control

```sh
npm run control
```

This changes only `output.cssFilename` from `[contenthash].css` to `[name].[contenthash].css`. Both CSS keys resolve and the check exits with code 0.

## Expected behavior

When both entries share a CSS file, both import keys should resolve to its URL. A single copy of the stylesheet on disk is enough.

To check the role of entry order, swap the `first` and `second` properties in `webpack.config.cjs` and run `npm test` again. The missing key changes to `first.css`.
