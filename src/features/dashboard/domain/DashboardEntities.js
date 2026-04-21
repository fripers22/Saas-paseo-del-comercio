/**
 * Dashboard Domain Entities
 */

export class DashboardStats {
  constructor({ totalProducts, totalViews, totalSales, totalRevenue }) {
    this.totalProducts = totalProducts || 0;
    this.totalViews = totalViews || 0;
    this.totalSales = totalSales || 0;
    this.totalRevenue = totalRevenue || 0;
  }

  isValid() {
    return (
      this.totalProducts >= 0 &&
      this.totalViews >= 0 &&
      this.totalSales >= 0 &&
      this.totalRevenue >= 0
    );
  }
}

export class StoreInfo {
  constructor({ storeId, storeName, owner, productsCount, rating }) {
    this.storeId = storeId;
    this.storeName = storeName;
    this.owner = owner;
    this.productsCount = productsCount || 0;
    this.rating = rating || 0;
  }
}

export default DashboardStats;
