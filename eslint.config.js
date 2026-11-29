// Code quality rules. Run with `npm run lint`.
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import prettierConfig from 'eslint-config-prettier';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'node_modules'] },
  js.configs.recommended,
  // The "type checked" rules look at the types, so they catch more: a promise nobody waits for,
  // a needless type assertion, an unsafe `any`.
  ...tseslint.configs.recommendedTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Keep names readable: no one-letter variable names.
      // Axis names x, y and z are the normal way to write 3D positions, so they are allowed.
      'id-length': ['error', { min: 2, exceptions: ['_', 'x', 'y', 'z'], properties: 'never' }],
    },
  },
  // Plain JavaScript files (this one, for example) have no types to check.
  { files: ['**/*.js'], extends: [tseslint.configs.disableTypeChecked] },
  // Turns off any rule that would fight with Prettier's formatting.
  prettierConfig,
  // Prettier does not wrap comments, so this keeps them to the same width as the code. Code lines
  // are Prettier's business (the huge limit means this only looks at comments).
  {
    files: ['**/*.{ts,tsx}'],
    rules: { 'max-len': ['error', { code: 1000, comments: 100, ignoreUrls: true }] },
  },
);
