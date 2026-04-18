import React from 'react';
import { useRouter } from 'next/router';
import CreateStorePage from '../src/features/store/view/pages/CreateStorePage';
import { useTheme } from '../src/shared/context/ThemeContext';
import { useStoreEdit } from '../src/shared/viewmodel/useStoreEdit';

export default function CrearTienda() {
  const router = useRouter();
  const { edit, storeId } = router.query;
  const { isDark } = useTheme();
  
  // Hook de viewmodel para carga de datos de tienda
  const isEditMode = edit === 'true' && !!storeId;
  const { storeData, loading, initializing } = useStoreEdit(storeId, isEditMode);

  return (
    <div
      style={{
        backgroundColor: isDark ? '#1a1a1a' : '#f9f9f9',
        minHeight: '100vh',
        transition: 'background-color 0.3s ease',
      }}
    >
      <CreateStorePage
        initialStoreData={storeData}
        isLoading={loading || initializing}
        isEditing={isEditMode}
      />
    </div>
  );
}
}