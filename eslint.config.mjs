import nx from '@nx/eslint-plugin';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['@cifraup/api/app'],
          depConstraints: [
            {
              sourceTag: 'layer:domain',
              onlyDependOnLibsWithTags: ['layer:domain'],
            },
            {
              sourceTag: 'layer:application',
              onlyDependOnLibsWithTags: ['layer:domain', 'layer:application'],
            },
            {
              sourceTag: 'layer:infrastructure',
              onlyDependOnLibsWithTags: [
                'layer:domain',
                'layer:application',
                'layer:infrastructure',
              ],
            },
            {
              sourceTag: 'layer:contracts',
              onlyDependOnLibsWithTags: ['layer:contracts'],
            },
            {
              sourceTag: 'scope:web',
              onlyDependOnLibsWithTags: ['layer:contracts'],
            },
            {
              sourceTag: 'scope:api',
              onlyDependOnLibsWithTags: [
                'layer:domain',
                'layer:application',
                'layer:infrastructure',
                'layer:contracts',
              ],
            },
            {
              sourceTag: 'type:e2e',
              onlyDependOnLibsWithTags: [
                'scope:api',
                'layer:domain',
                'layer:application',
                'layer:infrastructure',
                'layer:contracts',
              ],
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ['**/dist', '**/node_modules', '**/coverage', 'libs/infrastructure/src/lib/generated/**'],
  },
];
