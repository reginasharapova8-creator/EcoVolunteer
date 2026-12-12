import { build, transform } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { basename } from 'node:path'
import nextEnv from '@next/env'

process.env.NODE_ENV = 'production'
nextEnv.loadEnvConfig(process.cwd(), false)
const output = 'public/rebirth-runtime'
const options = {
  bundle: true,
  jsx: 'automatic',
  target: 'es2020',
  minify: true,
  write: false,
  outdir: output,
  charset: 'utf8',
  loader: { '.module.css': 'local-css' },
  plugins: [
    {
      name: 'public-assets',
      setup(ctx) {
        ctx.onResolve({ filter: /^\// }, (args) =>
          args.kind === 'url-token'
            ? { path: args.path, external: true }
            : undefined,
        )
      },
    },
  ],
}

// Keep server-only environment variables out of the independent browser build.
const validation = await build({
  ...options,
  entryPoints: ['lib/input.ts'],
  format: 'esm',
  entryNames: 'input-[hash]',
})
const input = validation.outputFiles[0]
const browser = await build({
  ...options,
  entryPoints: ['app/landing-client.tsx'],
  format: 'esm',
  entryNames: '[name]-[hash]',
  plugins: [
    {
      name: 'lazy-validation',
      setup(ctx) {
        ctx.onResolve({ filter: /^\.\.\/lib\/input$/ }, () => ({
          path: '/rebirth-runtime/' + basename(input.path),
          external: true,
        }))
      },
    },
  ],
  alias: {
    'react-dom/client': 'preact/compat/client',
    'react/jsx-runtime': 'preact/jsx-runtime',
    react: 'preact/compat',
  },
  define: { 'process.env.NODE_ENV': '"production"' },
})
const server = await build({
  ...options,
  entryPoints: ['scripts/landing.tsx'],
  platform: 'node',
  loader: { '.css': 'empty' },
  format: 'cjs',
  packages: 'external',
})
const entry = browser.outputFiles.find((f) =>
  /landing-client-.*\.js$/.test(f.path),
)
const ssr = server.outputFiles.find((f) => f.path.endsWith('.js'))
// CSS Modules have build-specific class names. Use the client bundle's names.
const componentCss = browser.outputFiles.find((f) => f.path.endsWith('.css'))
const globalCss = await transform(await readFile('app/style.css', 'utf8'), {
  loader: 'css',
  minify: true,
  target: 'es2020',
})
await mkdir(output, { recursive: true })
await writeFile(input.path, input.contents)
await writeFile(entry.path, entry.contents)
// Run the bundled TypeScript renderer locally at build time, without publishing it.
await mkdir('.render', { recursive: true })
await writeFile('.render/landing.cjs', ssr.contents)
const { default: renderer } = await import('../.render/landing.cjs')
const html = renderer.render(
  globalCss.code + componentCss.text,
  '/rebirth-runtime/' + basename(entry.path),
)
await writeFile(output + '/home.html', html)
console.log('Built REBIRTH landing page', html.length, 'characters')
