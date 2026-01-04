import esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/main.ts'],
  outfile: 'dist/main.js',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node18',
  sourcemap: true,
  resolveExtensions: ['.ts', '.tsx', '.js', '.json'],
  alias: {
    '@/lib/*': './src/lib/*',
    '@/features/*': './src/features/*',
    '@/config/*': './src/config/*',
  },

  packages: 'external',
});
