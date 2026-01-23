import { useRouter } from "next/router";
import { useEffect } from "react";

/**
 * Página de Organizaciones
 *
 * Redirige automáticamente a la página principal (/)
 * ya que actualmente no hay un listado de organizaciones.
 *
 * Ruta: /organizaciones
 */
export default function OrganizacionesPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirigir al inicio cuando el componente se monte
    router.replace("/");
  }, [router]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)",
        color: "#d4af37",
        fontFamily: "system-ui",
      }}
    >
      <div
        style={{
          fontSize: "3rem",
          marginBottom: "1.5rem",
        }}
      >
        🔄
      </div>
      <h1
        style={{
          fontSize: "2rem",
          fontWeight: "600",
          marginBottom: "1rem",
        }}
      >
        Redirigiendo al inicio...
      </h1>
      <p
        style={{
          fontSize: "1.1rem",
          opacity: 0.8,
          textAlign: "center",
          maxWidth: "400px",
        }}
      >
        La página de listado de organizaciones no está disponible. Serás
        redirigido automáticamente a la página principal.
      </p>
    </div>
  );
}
