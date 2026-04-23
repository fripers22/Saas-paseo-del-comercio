import dynamic from "next/dynamic";
import Head from "next/head";
import { useState } from "react";
import useEquipoMarketing from "../src/features/equipo_marketing/hooks/useEquipoMarketing";

// Cargar componentes dinámicamente sin SSR
const HomePage = dynamic(
  () => import("../src/features/home/view/pages/HomePage"),
  { ssr: false }
);

const ContactFloatingButton = dynamic(
  () => import("../src/features/equipo_marketing/components/ContactFloatingButton"),
  { ssr: false }
);

const ContactModal = dynamic(
  () => import("../src/features/equipo_marketing/components/ContactModal"),
  { ssr: false }
);

const ContactHookModal = dynamic(
  () => import("../src/features/equipo_marketing/components/ContactHookModal"),
  { ssr: false }
);

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://paseodelcomercio.com").replace(/\/$/, "");
const isTestDomain = /(^|\.)prueba\./i.test(siteUrl);

export default function Home() {
  // Estado para el modal
  const { miembros, config, loading, showModal, setShowModal, getWhatsAppUrl, isDark } =
    useEquipoMarketing();
  const [showHookModal, setShowHookModal] = useState(false);
  const whatsappUrl = getWhatsAppUrl();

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

      {/* Home Page */}
      <HomePage />

      {/* Botón flotante de contacto */}
      <ContactFloatingButton 
        onClickHandler={() => setShowHookModal(true)} 
        logoUrl={config?.logo}
      />

      {/* Modal gancho antes del modal principal */}
      <ContactHookModal
        isOpen={showHookModal}
        onClose={() => setShowHookModal(false)}
        onContinue={() => {
          setShowHookModal(false);
          setShowModal(true);
        }}
        isDark={isDark}
        logoUrl={config?.logo}
      />

      {/* Modal de equipo de marketing */}
      <ContactModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        miembros={miembros}
        config={config}
        loading={loading}
        whatsappUrl={whatsappUrl}
        isDark={isDark}
      />
    </>
  );
}
