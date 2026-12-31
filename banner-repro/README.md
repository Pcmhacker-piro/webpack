# BannerPlugin repeats the shebang in a shared JavaScript file

Two entry names point to the same CLI. With `output.filename` set to `[contenthash].js`, both chunks reference one output file. A single BannerPlugin adds a Node shebang with `raw: true`. The input file contains no shebang.

## Reproduce

Run each command separately in this directory. Both builds demonstrate the problem with webpack 5.114.5.

1. Run `npm ci`.
2. Run `npm run build`. The script prints the filenames and the first two lines of each bundle, then loads the bundle with Node.
3. Run `npm run production` to build with the default production minimizer.

## Actual behavior

The development build emits one file that starts with two identical lines.

```text
#!/usr/bin/env node
#!/usr/bin/env node
```

Node rejects the second line with `SyntaxError: Invalid or unexpected token`. In production the minimizer fails on line 2 with `Unexpected character '!'`.

## Expected behavior

The file should contain one shebang and print `cli ran` when loaded. Both builds should succeed.

## Controls

Change `[contenthash].js` to `[name].js` in `build.cjs` to emit separate files, or remove the `greet` entry. Either change allows both commands to succeed. Removing the plugin also works.

Tested with Node.js 26.4.0 and npm 11.17.0 on macOS 27.3.1 (arm64).
