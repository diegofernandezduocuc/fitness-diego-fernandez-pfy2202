import js from '@eslint/js';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**', 'public/mockServiceWorker.js', 'cypress/screenshots/**', 'cypress/videos/**'] },
  js.configs.recommended,
  { files: ['src/**/*.{js,jsx}', 'tests/**/*.{js,jsx}'],
    ...react.configs.flat.recommended,
    languageOptions: { ...react.configs.flat.recommended.languageOptions, globals: { ...globals.browser } },
    plugins: { react, 'react-hooks': hooks },
    settings: { react: { version: 'detect' } },
    rules: { ...react.configs.flat.recommended.rules, ...react.configs.flat['jsx-runtime'].rules, ...hooks.configs.recommended.rules, 'react/prop-types': 'off', 'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }] },
  },
  { files: ['tests/**/*.{js,jsx}'], languageOptions: { globals: { ...globals.jest, ...globals.node, ...globals.browser } } },
  { files: ['*.js', '*.cjs', 'scripts/**/*.mjs', 'tests/**/*.cjs'], languageOptions: { globals: { ...globals.node } } },
  { files: ['cypress/**/*.js'], languageOptions: { globals: { ...globals.browser, ...globals.mocha, cy: 'readonly', Cypress: 'readonly', expect: 'readonly' } } },
];
