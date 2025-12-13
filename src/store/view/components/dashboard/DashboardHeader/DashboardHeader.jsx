'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, Bell, Menu, X } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';

const DashboardHeader = ({ 
  onMenuToggle, 
  isSidebarOpen = true,
  searchPlaceholder = "Buscar productos...",
  onSearch,
  notifications = []
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const searchRef = useRef(null);
  const notificationRef = useRef(null);

  // Detectar tamaño de pantalla
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Cerrar notificaciones al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch && searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    // Búsqueda en tiempo real opcional
    if (onSearch && e.target.value.length > 2) {
      onSearch(e.target.value);
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <header className="dashboard-header">
      <div className="dashboard-header-content">
        {/* Botón de menú para móvil */}
        <button
          className={`menu-toggle ${isMobile ? 'visible' : 'hidden'}`}
          onClick={onMenuToggle}
          aria-label={isSidebarOpen ? 'Cerrar menú' : 'Abrir menú'}
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Barra de búsqueda */}
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={searchPlaceholder}
              className="search-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="search-clear"
                aria-label="Limpiar búsqueda"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </form>

        {/* Acciones del header */}
        <div className="header-actions">
          {/* Notificaciones */}
          <div className="notification-container" ref={notificationRef}>
            <button
              className={`notification-bell ${unreadNotifications > 0 ? 'has-notifications' : ''}`}
              onClick={() => setShowNotifications(!showNotifications)}
              aria-label={`Notificaciones ${unreadNotifications > 0 ? `(${unreadNotifications} nuevas)` : ''}`}
            >
              <Bell size={20} />
              {unreadNotifications > 0 && (
                <span className="notification-badge">
                  {unreadNotifications > 99 ? '99+' : unreadNotifications}
                </span>
              )}
            </button>

            {/* Dropdown de notificaciones */}
            {showNotifications && (
              <div className="notification-dropdown">
                <div className="notification-header">
                  <h3>Notificaciones</h3>
                  {unreadNotifications > 0 && (
                    <span className="unread-count">{unreadNotifications} nuevas</span>
                  )}
                </div>
                
                <div className="notification-list">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 5).map((notification, index) => (
                      <div 
                        key={notification.id || index}
                        className={`notification-item ${!notification.read ? 'unread' : ''}`}
                      >
                        <div className="notification-content">
                          <p className="notification-message">{notification.message}</p>
                          <span className="notification-time">{notification.time}</span>
                        </div>
                        {!notification.read && <div className="unread-indicator" />}
                      </div>
                    ))
                  ) : (
                    <div className="no-notifications">
                      <p>No tienes notificaciones nuevas</p>
                    </div>
                  )}
                </div>

                {notifications.length > 5 && (
                  <div className="notification-footer">
                    <button className="view-all-btn">Ver todas las notificaciones</button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Toggle de tema */}
          <ThemeToggle className="header-theme-toggle" />
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;