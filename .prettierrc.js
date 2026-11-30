module.exports = {
  printWidth: 150,
  trailingComma: 'es5',
  tabWidth: 2,
  semi: true,
  singleQuote: true,
  endOfLine: 'auto',
  overrides: [
    {
      files: 'wrangler.jsonc',
      options: { trailingComma: 'none' },
    },
  ],
};
