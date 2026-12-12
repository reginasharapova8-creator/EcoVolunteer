export default {
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    if (process.env.NODE_ENV !== 'production') return []
    return {
      beforeFiles: [{ source: '/', destination: '/rebirth-runtime/home.html' }],
    }
  },
  async redirects() {
    return [
      {
        source: '/rebirth-runtime/home.html',
        destination: '/',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/rebirth-runtime/:file.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'" +
              (process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '') +
              "; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
          },
          ...(process.env.PUBLISHED === 'true' &&
          (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === 'production')
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000' }]
            : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
        ],
      },
    ]
  },
}
