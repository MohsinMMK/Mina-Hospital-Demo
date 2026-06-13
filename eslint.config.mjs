import js from "@eslint/js"
import { defineConfig, globalIgnores } from "eslint/config"
import globals from "globals"
import nextPlugin from "@next/eslint-plugin-next"
import reactHooks from "eslint-plugin-react-hooks"
import tseslint from "typescript-eslint"

const nextCoreVitalsRules = nextPlugin.configs["core-web-vitals"].rules ?? {}
const reactHooksRules = reactHooks.configs.flat.recommended.rules ?? {}

const eslintConfig = defineConfig([
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
  ]),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2024,
      },
    },
    plugins: {
      "@next/next": nextPlugin,
      "react-hooks": reactHooks,
    },
    rules: {
      ...nextCoreVitalsRules,
      ...reactHooksRules,
    },
  },
  {
    files: ["**/*.config.{js,mjs,ts}", "e2e/**/*.ts", "src/**/*.test.ts", "src/**/*.test.tsx"],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
])

export default eslintConfig
