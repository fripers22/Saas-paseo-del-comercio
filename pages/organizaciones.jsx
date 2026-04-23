/**
 * Página de Organizaciones
 *
 * Redirige automáticamente a la página principal (/)
 * ya que actualmente no hay un listado de organizaciones.
 *
 * Ruta: /organizaciones
 */
export default function OrganizacionesPage() {
  return null;
}

/**
 * Redirigir en el servidor en lugar de en el cliente
 * para mejor SEO y evitar hooks en SSR
 */
export async function getServerSideProps() {
  return {
    redirect: {
      destination: "/",
      permanent: false,
    },
  };
}
