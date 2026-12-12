import { renderToStaticMarkup } from 'react-dom/server'
import Layout, { metadata as defaults } from '../app/layout'
import Home, { metadata } from '../app/page'
import { origin, published } from '../lib/site'

function Head() {
  const { title, description, openGraph: og, twitter, alternates } = metadata
  const image = og.images[0]
  const imageURL = new URL(image.url, origin || 'http://localhost:3000').href
  const tags = {
    description,
    robots: published ? 'index, follow' : 'noindex, nofollow',
    'twitter:card': twitter.card,
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': imageURL,
    'twitter:image:alt': image.alt,
    'google-site-verification': defaults.verification?.google,
    'yandex-verification': defaults.verification?.yandex,
  }
  const graph = {
    title,
    description,
    type: og.type,
    locale: og.locale,
    site_name: og.siteName,
    url: og.url,
    image: imageURL,
    'image:alt': image.alt,
    'image:width': image.width,
    'image:height': image.height,
  }
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{title}</title>
      {alternates && <link rel="canonical" href={alternates.canonical} />}
      <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      {Object.entries(tags).map(
        ([name, value]) =>
          value && <meta key={name} name={name} content={String(value)} />,
      )}
      {Object.entries(graph).map(
        ([key, value]) =>
          value && (
            <meta key={key} property={'og:' + key} content={String(value)} />
          ),
      )}
    </>
  )
}

// React generates the same markup and preload hints used by the development page.
export function render(css: string, script: string) {
  const page = renderToStaticMarkup(
    <Layout>
      <Home />
    </Layout>,
  )
  if (!page.includes('<head>')) throw new Error('Missing document head')
  const meta = renderToStaticMarkup(<Head />)
  const resources = '<style>' + css + '</style>'
  const bootstrap = '<script type="module" src="' + script + '"></script>'
  return (
    '<!doctype html>' +
    page
      .replace('<head>', () => '<head>' + meta)
      .replace('</head>', () => resources + bootstrap + '</head>')
  )
}
