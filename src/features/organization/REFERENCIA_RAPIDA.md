/**
 * ARCHIVO DE REFERENCIA RÁPIDA
 * 
 * Copiar y pegar según necesidad
 */

// ============================================
// IMPORTAR LA VISTA COMPLETA
// ============================================

import { OrganizationPage } from '@/src/features/organization';

// En tu componente:
export default function MyPage() {
  return <OrganizationPage organizationId="paseo-del-comercio" />;
}

// ============================================
// IMPORTAR COMPONENTES INDIVIDUALES
// ============================================

import {
  OrganizationBanner,
  OrganizationLogo,
  DescriptionSocialSection,
  StoresGrid,
  StoreCard,
  Pagination,
  useOrganizationViewModel
} from '@/src/features/organization';

// ============================================
// IMPORTAR EL HOOK VIEWMODEL
// ============================================

import { useOrganizationViewModel } from '@/src/features/organization';

const { organization, stores, currentPage, totalPages } = useOrganizationViewModel(organizationId);

// ============================================
// USAR COMPONENTE EN UNA PÁGINA EXISTENTE
// ============================================

// En pages/mi-pagina.jsx:
import { OrganizationPage } from '@/src/features/organization';

export default function MiPagina() {
  return (
    <div>
      <Header />
      <OrganizationPage organizationId="paseo-del-comercio" />
      <Footer />
    </div>
  );
}

// ============================================
// USAR CON ROUTER DINÁMICO
// ============================================

// La ruta ya existe en: pages/organizacion/[organizacionId].jsx
// Simplemente visita:
// http://localhost:3000/organizacion/paseo-del-comercio

// O desde código:
import { useRouter } from 'next/router';

const router = useRouter();
router.push(`/organizacion/paseo-del-comercio`);

// ============================================
// PASAR DIFERENTES IDS DE ORGANIZACIONES
// ============================================

// Opción 1: Hardcoded
<OrganizationPage organizationId="paseo-del-comercio" />
<OrganizationPage organizationId="centro-comercial-norte" />

// Opción 2: Desde URL params
import { useRouter } from 'next/router';

export default function DynamicOrgPage() {
  const router = useRouter();
  const { organizacionId } = router.query;
  
  return <OrganizationPage organizationId={organizacionId} />;
}

// Opción 3: Desde props
interface Props {
  organizationId: string;
}

export default function MyPage({ organizationId }: Props) {
  return <OrganizationPage organizationId={organizationId} />;
}

// ============================================
// ACCEDER A DATOS DEL VIEWMODEL
// ============================================

import { useOrganizationViewModel } from '@/src/features/organization';

export default function MyComponent() {
  const { organization, stores, currentPage, totalPages, loading, error } = 
    useOrganizationViewModel('paseo-del-comercio');

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <>
      <h1>{organization?.name}</h1>
      <p>Total de tiendas: {stores.length}</p>
      <p>Página {currentPage} de {totalPages}</p>
    </>
  );
}

// ============================================
// MANEJAR CLICK EN TIENDAS
// ============================================

import { useRouter } from 'next/router';
import { OrganizationPage } from '@/src/features/organization';

export default function OrgPageWithNavigation() {
  const router = useRouter();

  const handleStoreClick = (store) => {
    // Navegar a página de tienda (cuando esté implementada)
    router.push(`/tienda/${store.id}`);
  };

  return <OrganizationPage organizationId="paseo-del-comercio" />;
}

// ============================================
// AGREGAR NUEVA ORGANIZACIÓN A DATOS MOCKEADOS
// ============================================

// En src/features/organization/viewmodel/useOrganizationViewModel.js:

const MOCK_ORGANIZATIONS = {
  // ... organizaciones existentes ...
  'mi-organizacion': {
    id: 'mi-organizacion',
    name: 'Mi Organización',
    description: 'Descripción de mi organización...',
    bannerImage: '/url-a-imagen-banner.jpg',
    logoImage: '/url-a-logo.png',
    socialMedia: [
      { id: 1, name: 'Facebook', url: 'https://...', icon: 'facebook' },
      { id: 2, name: 'Instagram', url: 'https://...', icon: 'instagram' }
    ]
  }
};

const MOCK_STORES = {
  // ... tiendas existentes ...
  'mi-organizacion': [
    {
      id: 'tienda-1',
      name: 'Mi Primera Tienda',
      farefaImage: '/url-a-fachada.jpg',
      logo: '/url-a-logo.png',
      category: 'Categoría',
      description: 'Descripción'
    }
  ]
};

// Luego acceder vía:
// <OrganizationPage organizationId="mi-organizacion" />
// O URL: /organizacion/mi-organizacion

// ============================================
// PERSONALIZAR ESTILOS (CSS)
// ============================================

// Los estilos están dentro de cada componente con styled-jsx
// Para cambiar globalmente, editar el archivo del componente

// Ejemplo: Cambiar color del banner de tienda
// En src/features/organization/view/components/StoreCard.jsx:
// 
// .store-name-banner {
//   background: linear-gradient(135deg, #TU_COLOR_1 0%, #TU_COLOR_2 100%);
// }

// ============================================
// AGREGAR FILTROS O BÚSQUEDA (Futura feature)
// ============================================

// En useOrganizationViewModel.js, agregar:
// const [searchTerm, setSearchTerm] = useState('');
// const filteredStores = stores.filter(s => 
//   s.name.toLowerCase().includes(searchTerm.toLowerCase())
// );

// Luego pasar a StoresGrid:
// <StoresGrid stores={filteredStores} />

// ============================================
// USAR CON NEXT/IMAGE (Optimización)
// ============================================

// En StoreCard.jsx, reemplazar:
// <img src={store.farefaImage} />
// 
// Con:
// import Image from 'next/image';
// <Image 
//   src={store.farefaImage} 
//   alt={store.name}
//   layout="responsive"
//   width={500}
//   height={600}
// />

// ============================================
// EXPORTACIONES DISPONIBLES
// ============================================

// src/features/organization/index.js exporta:
// - OrganizationPage (componente principal)
// - OrganizationBanner
// - OrganizationLogo
// - DescriptionSocialSection
// - StoresGrid
// - StoreCard
// - Pagination
// - useOrganizationViewModel

// ============================================
// RUTAS DISPONIBLES
// ============================================

// Ruta dinámica ya configurada:
// /organizacion/[organizacionId]

// Organizaciones disponibles en datos mockeados:
// - paseo-del-comercio
// - centro-comercial-norte

// URLs:
// http://localhost:3000/organizacion/paseo-del-comercio
// http://localhost:3000/organizacion/centro-comercial-norte

// ============================================
// ARCHIVOS DE DOCUMENTACIÓN
// ============================================

// Documentación técnica: src/features/organization/README.md
// Ejemplos de uso: src/features/organization/EJEMPLOS.md
// Guía de prueba: src/features/organization/GUIA_PRUEBA.md
// Estructura visual: src/features/organization/ESTRUCTURA_VISUAL.js
// Implementación completada: src/features/organization/IMPLEMENTACION_COMPLETADA.md
// Este archivo (referencia rápida): src/features/organization/REFERENCIA_RAPIDA.md
