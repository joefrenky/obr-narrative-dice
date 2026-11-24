// Code quality rules. Run with `npm run lint`.
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist', 'dist-artifact', 'coverage', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Keep names readable: no one-letter variable names.
      // Axis names x, y and z are the normal way to write 3D positions, so they are allowed.
      'id-length': ['error', { min: 2, exceptions: ['_', 'x', 'y', 'z'], properties: 'never' }],
    },
  },
  // Turns off any rule that would fight with Prettier's formatting.
  prettierConfig,
);
