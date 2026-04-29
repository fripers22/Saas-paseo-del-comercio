'use client';

import { useState } from "react";
import Head from "next/head";
import dynamic from "next/dynamic";
import useEquipoMarketing from "../../../equipo_marketing/hooks/useEquipoMarketing";

const HomePage = dynamic(
  () => import("../pages/HomePage"),
  { ssr: false }
);

const ContactFloatingButton = dynamic(
  () => import("../../../equipo_marketing/components/ContactFloatingButton"),
  { ssr: false }
);

const ContactModal = dynamic(
  () => import("../../../equipo_marketing/components/ContactModal"),
  { ssr: false }
);

const ContactHookModal = dynamic(
  () => import("../../../equipo_marketing/components/ContactHookModal"),
  { ssr: false }
);

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://paseodelcomercio.com").replace(/\/$/, "");
const isTestDomain = /(^|\.)prueba\./i.test(siteUrl);

export default function HomeClient() {
  const { miembros, config, loading, showModal, setShowModal, getWhatsAppUrl, isDark } =
    useEquipoMarketing();
  const [showHookModal, setShowHookModal] = useState(false);
  const whatsappUrl = getWhatsAppUrl();

  // Estado de intro elevado aquí para ocultar el botón flotante durante la introducción
  const [introVisible, setIntroVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    return sessionStorage.getItem('intro_completed') !== 'true';
  });

  const handleIntroComplete = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('intro_completed', 'true');
    }
    setIntroVisible(false);
  };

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

      <HomePage showIntro={introVisible} onIntroComplete={handleIntroComplete} />

      {!introVisible && <ContactFloatingButton 
        onClickHandler={() => setShowHookModal(true)} 
        logoUrl={config?.logo}
      />}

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
