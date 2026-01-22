/**
 * EJEMPLO DE INTEGRACIÓN
 * 
 * Este archivo muestra ejemplos de cómo usar el módulo de organización
 * en diferentes contextos
 */

// ============================================
// EJEMPLO 1: Usar en una página existente
// ============================================

// En cualquier archivo .jsx:
import { OrganizationPage } from '@/src/features/organization';

export default function MyCustomPage() {
  return (
    <div>
      <header>Mi Página Personalizada</header>
      <OrganizationPage organizationId="paseo-del-comercio" />
      <footer>Mi Footer</footer>
    </div>
  );
}

// ============================================
// EJEMPLO 2: Usar componentes individuales
// ============================================

import {
  OrganizationBanner,
  OrganizationLogo,
  DescriptionSocialSection,
  StoresGrid,
  Pagination,
  useOrganizationViewModel
} from '@/src/features/organization';

export default function CustomLayout() {
  const { 
    organization, 
    stores, 
    currentPage, 
    totalPages,
    goToNextPage,
    goToPreviousPage,
    goToPage
  } = useOrganizationViewModel('paseo-del-comercio');

  return (
    <>
      <OrganizationBanner organization={organization} />
      <OrganizationLogo organization={organization} />
      <DescriptionSocialSection organization={organization} />
      <StoresGrid stores={stores} />
      <Pagination 
        currentPage={currentPage}
        totalPages={totalPages}
        onNextPage={goToNextPage}
        onPreviousPage={goToPreviousPage}
        onGoToPage={goToPage}
      />
    </>
  );
}

// ============================================
// EJEMPLO 3: Ruta dinámica con URL
// ============================================

// La ruta ya existe en: pages/organizacion/[organizacionId].jsx
// Acceso directo:
// - http://localhost:3000/organizacion/paseo-del-comercio
// - http://localhost:3000/organizacion/centro-comercial-norte

// ============================================
// EJEMPLO 4: Agregar nueva organización
// ============================================

// En useOrganizationViewModel.js, agregar a MOCK_ORGANIZATIONS:

const MOCK_ORGANIZATIONS = {
  // ... organizaciones existentes ...
  
  'mi-nueva-organizacion': {
    id: 'mi-nueva-organizacion',
    name: 'Mi Nueva Organización',
    description: 'Descripción de mi organización',
    bannerImage: '/url-a-imagen-banner.jpg',
    logoImage: '/url-a-logo.png',
    socialMedia: [
      { 
        id: 1, 
        name: 'Facebook', 
        url: 'https://facebook.com/...', 
        icon: 'facebook' 
      },
      // ... más redes ...
    ]
  }
};

// Entonces acceder vía: /organizacion/mi-nueva-organizacion

// ============================================
// EJEMPLO 5: Manejo de clics en tiendas
// ============================================

import { useRouter } from 'next/router';

export default function OrgPageWithNavigation() {
  const router = useRouter();

  const handleStoreClick = (store) => {
    // Navegar a la página de la tienda
    router.push(`/tienda/${store.id}`);
  };

  return (
    // ... componentes ...
  );
}

// ============================================
// EJEMPLO 6: Personalizar estilos
// ============================================

// Los estilos están en cada componente con styled-jsx
// Para personalizar globalmente, editar los archivos individuales
// 
// Por ejemplo, en StoreCard.jsx:
// - Cambiar color del banner: Editar backgroundColor del .store-name-banner
// - Cambiar tamaño de logo: Editar width/height del .store-logo-badge
// - Cambiar efectos hover: Editar .store-card:hover

// ============================================
// EJEMPLO 7: Estructura de datos esperada
// ============================================

const exampleOrganization = {
  id: 'unique-id',
  name: 'Nombre Organización',
  description: 'Descripción larga de la organización...',
  bannerImage: '/path/to/banner.jpg',
  logoImage: '/path/to/logo.png',
  socialMedia: [
    {
      id: 1,
      name: 'Facebook',
      url: 'https://facebook.com/...',
      icon: 'facebook'  // 'facebook' | 'instagram' | 'whatsapp' | 'twitter' | 'linkedin'
    }
  ]
};

const exampleStore = {
  id: 'store-1',
  name: 'Nombre Tienda',
  farefaImage: '/path/to/facade.jpg',
  logo: '/path/to/store-logo.png',
  category: 'Electrónica',
  description: 'Descripción corta'
};

// ============================================
// EJEMPLO 8: Conectar con API real
// ============================================

// Archivo: src/services/organizationService.js
// 
// export async function fetchOrganization(organizationId) {
//   const response = await fetch(`/api/organizaciones/${organizationId}`);
//   return await response.json();
// }
// 
// export async function fetchOrganizationStores(organizationId, page = 1) {
//   const response = await fetch(
//     `/api/organizaciones/${organizationId}/tiendas?page=${page}`
//   );
//   return await response.json();
// }

// Luego en useOrganizationViewModel.js:
// 
// useEffect(() => {
//   const loadData = async () => {
//     try {
//       const org = await fetchOrganization(organizationId);
//       const storesData = await fetchOrganizationStores(organizationId);
//       
//       setOrganization(org);
//       setStores(storesData);
//     } catch (err) {
//       setError(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };
//   
//   loadData();
// }, [organizationId]);
