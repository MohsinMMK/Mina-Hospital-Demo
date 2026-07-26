/* eslint-disable @typescript-eslint/no-require-imports */
/* global require */

const Module = require("node:module")
const path = require("node:path")

const originalResolveFilename = Module._resolveFilename
const typescript6Root = path.dirname(require.resolve("@typescript/old/package.json"))

Module._resolveFilename = function resolveWithTypeScript6(request, parent, isMain, options) {
  if (request === "typescript") {
    return require.resolve("@typescript/old")
  }

  if (request.startsWith("typescript/")) {
    return path.join(typescript6Root, request.slice("typescript/".length))
  }

  return originalResolveFilename.call(this, request, parent, isMain, options)
}

const eslintRoot = path.dirname(require.resolve("eslint/package.json"))
require(path.join(eslintRoot, "bin/eslint.js"))
