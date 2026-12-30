import { hacxy } from '@hacxy/eslint-config'

export default [
  {
    ignores: ['dist/', '.astro/'],
  },
  ...hacxy({ react: true, node: true }),
  {
    rules: {
      'unicorn/filename-case': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
]
