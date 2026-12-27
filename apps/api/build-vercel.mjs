/**
 * Vercel build: one file with the API and the workspace packages, npm packages left outside.
 * Why: Vercel compiles file by file, and Node then finds neither './auth' (no extension) nor
 * @portfolio/shared (TypeScript source). The local server (src/dev.ts) does not use this file.
 */
import { build } from 'esbuild'

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/index.mjs',
  bundle: true,
  platform: 'node',
  target: 'node24',
  format: 'esm',
  sourcemap: true,
  // Vercel's Hono preset only accepts an entry file that imports "hono" itself.
  banner: { js: "import 'hono'" },
  plugins: [
    {
      name: 'npm-packages-stay-outside',
      setup(b) {
        b.onResolve({ filter: /^[^./]/ }, (args) => (args.kind === 'entry-point' || args.path.startsWith('@portfolio/') ? undefined : { path: args.path, external: true }))
      },
    },
  ],
})
