'use client';

import React from 'react';
import { useRouter } from 'next/router';
import { useTheme } from '../../../../shared/context/ThemeContext';
import { useStoreEdit } from '../../../../shared/viewmodel/useStoreEdit';
import dynamic from 'next/dynamic';

const CreateStorePage = dynamic(() => import('../pages/CreateStorePage'), {
  ssr: false
});

export default function CrearTiendaClient() {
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
        initialData={storeData}
        isLoading={loading || initializing}
        isEditing={isEditMode}
      />
    </div>
  );
}
