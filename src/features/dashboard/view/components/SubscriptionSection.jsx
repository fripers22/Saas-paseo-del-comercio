import React from 'react';

export default function SubscriptionSection() {
  return (
    <div className="subscription-section">
      <h2 className="subscription-title">
        Gestión de Suscripción
      </h2>
      <div className="subscription-cards-container">
        <button className="subscription-cta-button primary">
          💳 Historial de Pagos
        </button>
        <button className="subscription-cta-button featured">
          💰 Hacer Pago
        </button>
        <button className="subscription-cta-button secondary">
          👤 Mi Cuenta
        </button>
      </div>
    </div>
  );
}
