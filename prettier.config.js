import hacxyConfig from '@hacxy/prettier-config' with { type: 'json' }

export default {
  ...hacxyConfig,
  plugins: ['prettier-plugin-astro'],
  overrides: [
    {
      files: '*.astro',
      options: {
        parser: 'astro',
      },
    },
  ],
}
