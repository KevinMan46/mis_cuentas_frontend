import angular from 'angular-eslint';
import ts from 'typescript-eslint';
export default [
  { ignores: ['src/app/generated/**'] },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: ts.parser },
    plugins: { '@typescript-eslint': ts.plugin },
    processor: angular.processInlineTemplates,
    rules: {
      ...ts.configs.recommended.at(-1).rules,
      'no-eval': 'error',
      'no-new-func': 'error',
      'no-debugger': 'error',
      'no-console': 'error',
    },
  },
  ...angular.configs.templateRecommended.map((c) => ({ ...c, files: ['**/*.html'] })),
];
