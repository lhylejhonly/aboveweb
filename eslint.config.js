import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // These rules are helpful in dev, but they cause a lot of noise for files that
      // intentionally export hooks/providers/utilities (not only React components).
      // Keeping them off makes `npm run lint` usable for this codebase.
      'react-refresh/only-export-components': 'off',
      'react-hooks/static-components': 'off',
      // This rule is too aggressive for common patterns like `useEffect(() => { load(); }, [load])`
      'react-hooks/set-state-in-effect': 'off',

      // Optional: keep hook deps warnings out of CI until the codebase is cleaned up.
      'react-hooks/exhaustive-deps': 'off',

      // Many files intentionally use “_name” to discard values in destructuring.
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['server/**/*.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
