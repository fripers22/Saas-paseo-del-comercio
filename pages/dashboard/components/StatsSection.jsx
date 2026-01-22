import React, { useState, useEffect } from 'react';
import { dashboardProducts } from '../../src/store/data/dashboardData';
import { getProductStats, getAvailableProducts, getChartData, loadStatsFromDB } from '../../src/store/data/dynamicStats';

export default function StatsSection() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('lastyear');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [statsData, setStatsData] = useState({});
  const [availableProducts, setAvailableProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  useEffect(() => {
    loadStatsFromDB();
    setAvailableProducts(getAvailableProducts());
    updateStatsData();
  }, []);

  useEffect(() => {
    updateStatsData();
    setCurrentPage(1);
  }, [selectedProduct, selectedTimeRange]);

  const updateStatsData = () => {
    setIsLoading(true);
    setTimeout(() => {
      const chartData = getChartData(selectedProduct, selectedTimeRange);
      const productStats = getProductStats(selectedProduct, selectedTimeRange);
      setStatsData({
        chartData,
        stats: productStats.data || {},
        totalViews: chartData.totalViews || 0,
        averageDaily: chartData.averageDaily || 0,
        growthRate: chartData.growthRate || 0
      });
      setIsLoading(false);
    }, 300);
  };

  const mockProducts = dashboardProducts;
  const chartData = statsData.chartData || { timeBased: [], productViews: [] };

  const handleTimeRangeChange = (value) => setSelectedTimeRange(value);
  const handleProductChange = (value) => setSelectedProduct(value);

  const filters = {
    timeRanges: [
      { value: 'lastweek', label: 'Última semana' },
      { value: 'lastmonth', label: 'Último mes' },
      { value: 'last3months', label: 'Últimos 3 meses' },
      { value: 'last6months', label: 'Últimos 6 meses' },
      { value: 'lastyear', label: 'Último año' }
    ]
  };

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const totalPages = Math.ceil(mockProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentProducts = mockProducts.sort((a, b) => b.clicks - a.clicks).slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push(<span key={i} style={{ color: isDark ? '#f4d03f' : '#f59e0b' }}>★</span>);
      } else if (i === Math.ceil(rating) && rating % 1 >= 0.5) {
        stars.push(<span key={i} style={{ color: isDark ? '#f4d03f' : '#f59e0b', opacity: 0.6 }}>★</span>);
      } else {
        stars.push(<span key={i} style={{ color: isDark ? '#4b5563' : '#e5e7eb' }}>★</span>);
      }
    }
    return stars;
  };

  // ...existing code for rendering (copy from index.jsx)
  return (
    <div style={{ padding: '0.5rem' }}>
      {/* ...existing code for rendering stats section... */}
    </div>
  );
}
