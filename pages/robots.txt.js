const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://paseodelcomercio.com').replace(/\/$/, '');
const isTestDomain = /(^|\.)prueba\./i.test(siteUrl);

export async function getServerSideProps({ res }) {
  const robots = isTestDomain
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

  res.setHeader('Content-Type', 'text/plain');
  res.write(robots);
  res.end();

  return {
    props: {},
  };
}

export default function RobotsTxt() {
  return null;
}
