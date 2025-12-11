import dynamic from 'next/dynamic';

const SellerDashboard = dynamic(() => import('../../src/store/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando dashboard...</div>
});

const DashboardHomePage = dynamic(() => import('../../src/store/view/pages/DashboardHomePageOptimized'), {
  ssr: false
});

export default function Dashboard() {
  return (
    <SellerDashboard>
      <DashboardHomePage />
    </SellerDashboard>
  );
}
