import js from '@eslint/js';
import globals from 'globals';
import tseslint from '@typescript-eslint/eslint-plugin';
import tsparser from '@typescript-eslint/parser';

// "No academic data kept in the browser" (kept by the owner, decision 7.9 of PR #1660).
const NO_ACADEMIC_BROWSER_STORAGE =
  'No academic data kept in the browser: academic screens use no localStorage, sessionStorage, IndexedDB, Cache API or service worker.';
const BROWSER_STORAGE_NAMES = '/localStorage|sessionStorage|indexedDB|IDBDatabase|CacheStorage/';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'worker-configuration.d.ts', '.claude/**'],
  },
  js.configs.recommended,
  {
    files: ['**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node, ...globals.browser },
    },
    rules: {
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsparser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: { ...globals.browser, ...globals.worker, ...globals.node },
    },
    plugins: { '@typescript-eslint': tseslint },
    rules: {
      ...tseslint.configs.recommended.rules,
      'no-undef': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', ignoreRestSiblings: true },
      ],
    },
  },
  {
    // The only type-aware rule; tests are linted without building TypeScript programs.
    files: ['**/*.ts', '**/*.tsx'],
    ignores: ['tests/**'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
    },
  },
  {
    // The academic front end: the four surfaces and the consumers outside them (year, shell,
    // settings, Painel accounts and Auditoria).
    files: [
      'src/features/gradebook/operational-workspace/**/*.{ts,tsx}',
      'src/features/gradebook/audit-workspace/**/*.{ts,tsx}',
      'src/features/gradebook/performance/**/*.{ts,tsx}',
      'src/features/gradebook/council/**/*.{ts,tsx}',
      'src/platform/gradebook-year-provider.tsx',
      'src/platform/gradebook-workspace-shell.tsx',
      'src/platform/gradebook-council-surface.tsx',
      'src/platform/pages.tsx',
      'src/features/student-portal-admin/accounts/accounts-client-v2.ts',
      'src/features/gradebook/import/import-diagnostics-client-v1.ts',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          `Identifier[name=${BROWSER_STORAGE_NAMES}]`,
          `Literal[value=${BROWSER_STORAGE_NAMES}]`,
          "MemberExpression[property.name='open']:matches([object.name='caches'], [object.property.name='caches'])",
          "MemberExpression[property.name='serviceWorker']:matches([object.name='navigator'], [object.property.name='navigator'])",
          "MemberExpression[property.name='register']:matches([object.name='serviceWorker'], [object.property.name='serviceWorker'])",
        ].map((selector) => ({ selector, message: NO_ACADEMIC_BROWSER_STORAGE })),
      ],
    },
  },
];
