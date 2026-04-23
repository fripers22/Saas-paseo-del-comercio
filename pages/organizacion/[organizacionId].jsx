import { useRouter } from "next/router";
import dynamic from "next/dynamic";

// Cargar OrganizationPage dinámicamente sin SSR para evitar problemas de hidratación
const OrganizationPageComponent = dynamic(
  () => import("../../src/features/organization/view/pages/OrganizationPage"),
  {
    ssr: false,
  },
);

export default function OrganizationPage() {
  const router = useRouter();
  const { organizacionId } = router.query;

  // El componente dinámico maneja su propio estado de carga
  return <OrganizationPageComponent organizationId={organizacionId} />;
}
