import dynamic from "next/dynamic";
import Head from "next/head";

// Cargar HomePage dinámicamente sin SSR para evitar problemas de hidratación
const HomePage = dynamic(
  () => import("../src/features/home/view/pages/HomePage"),
  {
    ssr: false,
  },
);

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://paseodelcomercio.com").replace(/\/$/, "");
const isTestDomain = /(^|\.)prueba\./i.test(siteUrl);

export default function Home() {
  return (
    <>
      <Head>
        <title>Paseo del Comercio</title>
        <meta
          name="description"
          content="Centro comercial virtual 24/7 que conecta clientes con productos y tiendas en Santander."
        />
        <link rel="canonical" href={`${siteUrl}/`} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Paseo del Comercio" />
        <meta property="og:title" content="Paseo del Comercio" />
        <meta
          property="og:description"
          content="Centro comercial virtual 24/7 que conecta clientes con productos y tiendas en Santander."
        />
        <meta property="og:url" content={`${siteUrl}/`} />
        {isTestDomain ? <meta name="robots" content="noindex,nofollow" /> : null}
      </Head>
      <HomePage />
    </>
  );
}
