const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://paseodelcomercio.com').replace(/\/$/, '');

export async function getServerSideProps({ res }) {
  const now = new Date().toISOString();

  const urls = [
    '/',
    '/plazoleta',
    '/login',
    '/registro',
    '/filtros',
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url>\n    <loc>${siteUrl}${path}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${path === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
  )
  .join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml');
  res.write(body);
  res.end();

  return {
    props: {},
  };
}

export default function SiteMap() {
  return null;
}
