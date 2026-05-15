module.exports = {
  extends: ['stylelint-config-standard'],
  customSyntax: 'postcss-html',
  overrides: [
    {
      files: ['**/*.vue'],
      customSyntax: 'postcss-html',
    },
  ],
  rules: {
    'selector-class-pattern': ['^[a-z][a-zA-Z0-9-]*$', { resolveNestedSelectors: true }],
    'custom-property-pattern': '^[a-z][a-z0-9-]*$',
    'declaration-empty-line-before': null,
    'color-function-notation': 'modern',
    'alpha-value-notation': 'percentage',
    'value-no-vendor-prefix': null,
    'property-no-vendor-prefix': null,
    'no-descending-specificity': null,
  },
  ignoreFiles: ['dist/**', 'node_modules/**', 'coverage/**'],
}
