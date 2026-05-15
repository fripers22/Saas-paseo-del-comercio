/**
 * =========================================
 * VISTA DE ESTADÍSTICAS CON FILTRO POR RANGO DE FECHAS
 * =========================================
 *
 * Componente principal de estadísticas del dashboard con:
 * - Filtros por rango de fechas personalizado
 * - KPIs principales (visualizaciones, contactos, compartidos, tasa conversión)
 * - Gráfico de tendencia temporal
 * - Tablas de productos top (más vistos, más contactados, más compartidos)
 * - Comparativa vs período anterior
 *
 * @module features/dashboard/view/components/StatsSection
 * @author Comercio en Santander
 * @created 2026-01-25
 */

import React, { useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/router";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import ProfessionalModal from "@/shared/components/Modal/ProfessionalModal";
import { useTheme } from "@/shared/context/ThemeContext";
import {
  getKPIsPrincipales,
  getEstadisticasPorRango,
  getProductosMasVistos,
  getProductosMasContactados,
  getProductosMasCompartidos,
  getComparativaPeriodos,
  parsearPeriodo,
} from "@/features/dashboard/viewmodel/dashboard-data.contract";
import {
  syncUserSessionUseCase,
  getUserStoresByClerkIdUseCase,
} from "../../application/use-cases/user-operations.use-case";

export default function StatsSectionNew() {
  const { user, isLoaded, isSignedIn } = useUser();
  const userId = user?.id;
  const router = useRouter();
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [tiendaId, setTiendaId] = useState(null);
  const [resolviendoTienda, setResolviendoTienda] = useState(true);
  const [sinTiendaConfirmada, setSinTiendaConfirmada] = useState(false);
  const [errorResolucionTienda, setErrorResolucionTienda] = useState("");

  // Estado para esperar que la sesión de Clerk esté estable
  const [sesionClerkEstable, setSesionClerkEstable] = useState(false);

  // Estados para modales de error
  const [errorModal, setErrorModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "error",
  });

  // Estados para filtros
  const [periodo, setPeriodo] = useState("30d");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [productoFiltro, setProductoFiltro] = useState("all");

  // Estados para datos
  const [kpis, setKpis] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [productosMasVistos, setProductosMasVistos] = useState([]);
  const [productosMasContactados, setProductosMasContactados] = useState([]);
  const [productosMasCompartidos, setProductosMasCompartidos] = useState([]);
  const [comparativa, setComparativa] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isTabletOrMobile, setIsTabletOrMobile] = useState(false); // Para modal fullscreen

  const verificarSesionServidor = async (intento = 1) => {
    const MAX_REINTENTOS = 3;
    const DELAY_BASE = 500; // ms

    const result = await syncUserSessionUseCase();

    if (!result.authenticated && intento < MAX_REINTENTOS) {
      const delay = DELAY_BASE * Math.pow(2, intento - 1); // 500, 1000, 2000ms
      console.log(
        `⏳ [StatsSectionNew] Reintentando verificación de sesión (intento ${intento + 1}/${MAX_REINTENTOS}) en ${delay}ms...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
      return verificarSesionServidor(intento + 1);
    }

    return result.authenticated || false;
  };

  // Esperar a que la sesión de Clerk esté estable (isLoaded + isSignedIn por al menos 500ms)
  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setSesionClerkEstable(false);
      return;
    }

    const timeoutId = setTimeout(() => {
      setSesionClerkEstable(true);
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [isLoaded, isSignedIn]);

  // Detectar tamaño de pantalla
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      // Incluir tablets (hasta 1024px) para modal fullscreen de notificaciones
      setIsTabletOrMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Detectar ID de tienda del usuario desde la BD
  useEffect(() => {
    const fetchTiendaId = async () => {
      // B) Esperar a que la sesión de Clerk esté estable
      if (!sesionClerkEstable) {
        console.log(
          "⏳ [StatsSectionNew] Esperando sesión de Clerk estable...",
        );
        return;
      }

      if (tiendaId) {
        setResolviendoTienda(false);
        return;
      }

      if (sinTiendaConfirmada) {
        setResolviendoTienda(false);
        return;
      }

      if (!isSignedIn) {
        setResolviendoTienda(false);
        setSinTiendaConfirmada(false);
        setErrorResolucionTienda(
          "Debes iniciar sesión para acceder a estadísticas.",
        );
        mostrarError(
          "🔒 Sesión no iniciada",
          "Debes iniciar sesión para acceder a estadísticas.",
          "warning",
        );
        return;
      }

      if (!userId) {
        console.log("⚠️ [StatsSectionNew] No user ID disponible");
        setResolviendoTienda(false);
        setErrorResolucionTienda(
          "No pudimos validar tu sesión en este momento. Intenta recargar la página.",
        );
        return;
      }

      setResolviendoTienda(true);
      setErrorResolucionTienda("");

      const sesionLista = await verificarSesionServidor();
      if (!sesionLista) {
        console.warn("⚠️ [StatsSectionNew] Sesión aún no lista en servidor");

        setResolviendoTienda(false);
        setSinTiendaConfirmada(false);
        setErrorResolucionTienda(
          "No fue posible validar tu sesión en el servidor. Reintenta en unos segundos.",
        );

        mostrarError(
          "⏳ Inicializando sesión",
          "Tu sesión aún se está sincronizando con el servidor. Intenta de nuevo en unos segundos.",
          "info",
        );
        return;
      }

      try {
        setSinTiendaConfirmada(false);

        // Primero intentar desde metadata de Clerk
        const storeIdFromMetadata =
          user?.publicMetadata?.storeId || user?.unsafeMetadata?.storeId;
        if (storeIdFromMetadata) {
          console.log(
            `✅ [StatsSectionNew] StoreID encontrado en Clerk metadata: ${storeIdFromMetadata}`,
          );
          setTiendaId(storeIdFromMetadata);
          setResolviendoTienda(false);
          setErrorResolucionTienda("");
          return;
        }

        // Si no está en metadata, consultar desde la BD
        console.log(
          `🔍 [StatsSectionNew] Buscando tienda para clerkUserId: ${userId}`,
        );
        const result = await getUserStoresByClerkIdUseCase(userId);

        if (!result.success) {
          console.error(
            `❌ [StatsSectionNew] Error al obtener tienda:`,
            result.error,
          );
          mostrarError(
            "❌ Error al obtener tienda",
            `No se pudo obtener la tienda. ${result.error || ""}`,
          );
          return;
        }

        if (result.stores && result.stores.length > 0) {
          console.log(
            `✅ [StatsSectionNew] Tienda encontrada: ${result.stores[0].id}`,
          );
          setTiendaId(result.stores[0].id);
          setResolviendoTienda(false);
          setSinTiendaConfirmada(false);
          setErrorResolucionTienda("");
        } else {
          console.log(`⚠️ [StatsSectionNew] Usuario sin tiendas registradas`);
          setResolviendoTienda(false);
          setSinTiendaConfirmada(true);
          setErrorResolucionTienda("");
          mostrarError(
            "ℹ️ Sin tienda",
            "No se encontró una tienda asociada a tu cuenta. Crea una tienda para ver estadísticas.",
            "info",
          );
        }
      } catch (error) {
        console.error(
          "❌ [StatsSectionNew] Error al obtener tienda del usuario:",
          error,
        );
        setResolviendoTienda(false);
        setSinTiendaConfirmada(false);
        setErrorResolucionTienda(
          `No se pudo cargar la información de tu tienda: ${error.message}`,
        );
        mostrarError(
          "❌ Error al cargar datos",
          `No se pudo cargar la información: ${error.message}`,
        );
      }
    };

    fetchTiendaId();
  }, [
    userId,
    isLoaded,
    isSignedIn,
    tiendaId,
    sinTiendaConfirmada,
    sesionClerkEstable,
  ]);

  // Cargar datos cuando cambian filtros o tienda
  useEffect(() => {
    if (isLoaded && isSignedIn && tiendaId) {
      cargarEstadisticas();
    }
  }, [tiendaId, periodo, fechaInicio, fechaFin, isLoaded, isSignedIn]);

  /**
   * Mostrar modal de error
   */
  const mostrarError = (titulo, mensaje, tipo = "error") => {
    setErrorModal({
      isOpen: true,
      title: titulo,
      message: mensaje,
      type: tipo,
    });
  };

  /**
   * Cerrar modal de error
   * Si es error 401 (sesión expirada), redirige al login
   */
  const cerrarModalError = () => {
    const esError401 = errorModal.title.includes("Sesión expirada");

    setErrorModal({
      isOpen: false,
      title: "",
      message: "",
      type: "error",
    });

    // Si la sesión expiró, redirigir al login
    if (esError401) {
      router.push("/login");
    }
  };

  /**
   * Cargar todas las estadísticas
   */
  const cargarEstadisticas = async () => {
    setLoading(true);
    try {
      const fechas =
        periodo === "custom"
          ? { inicio: fechaInicio, fin: fechaFin }
          : parsearPeriodo(periodo);

      console.log("🔄 Iniciando cargarEstadisticas con tiendaId:", tiendaId);

      // Cargar datos en paralelo
      const [
        kpisData,
        historicoData,
        masVistos,
        masContactados,
        masCompartidos,
        comparativaData,
      ] = await Promise.all([
        getKPIsPrincipales(tiendaId, periodo, fechas),
        getEstadisticasPorRango(tiendaId, fechas),
        getProductosMasVistos(tiendaId, { limit: 5 }).catch((e) => {
          console.error("❌ Error en getProductosMasVistos:", e);
          return [];
        }),
        getProductosMasContactados(tiendaId, { limit: 5 }).catch((e) => {
          console.error("❌ Error en getProductosMasContactados:", e);
          return [];
        }),
        getProductosMasCompartidos(tiendaId, { limit: 5 }).catch((e) => {
          console.error("❌ Error en getProductosMasCompartidos:", e);
          return [];
        }),
        periodo !== "custom" ? getComparativaPeriodos(tiendaId, periodo) : null,
      ]);

      console.log("✅ Datos cargados:", {
        masVistos,
        masContactados,
        masCompartidos,
      });

      setKpis(kpisData);
      setHistorico(historicoData);
      setProductosMasVistos(masVistos);
      setProductosMasContactados(masContactados);
      setProductosMasCompartidos(masCompartidos);
      setComparativa(comparativaData);
    } catch (error) {
      console.error("❌ Error al cargar estadísticas:", error);

      // Mostrar modal según el tipo de error
      if (error.status === 401 || error.message?.includes("autenticado")) {
        mostrarError(
          "🔒 Sesión expirada",
          "Tu sesión ha expirado. Por favor, vuelve a iniciar sesión para acceder a tus estadísticas.",
          "warning",
        );
      } else if (error.status === 403 || error.message?.includes("permiso")) {
        mostrarError(
          "⛔ Acceso denegado",
          "No tienes permiso para ver las estadísticas de esta tienda. Solo puedes ver las estadísticas de tus propias tiendas.",
          "error",
        );
      } else if (
        error.status === 404 ||
        error.message?.includes("no encontrado")
      ) {
        mostrarError(
          "🔍 Datos no encontrados",
          "No se encontraron datos de la tienda. Asegúrate de tener una tienda creada en tu cuenta.",
          "info",
        );
      } else {
        mostrarError(
          "❌ Error al cargar estadísticas",
          "Hubo un problema al cargar tus estadísticas. Por favor, intenta de nuevo más tarde.",
          "error",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Manejar cambio de período
   */
  const handlePeriodoChange = (nuevoPeriodo) => {
    setPeriodo(nuevoPeriodo);
    if (nuevoPeriodo !== "custom") {
      setFechaInicio("");
      setFechaFin("");
    }
  };

  /**
   * Formatear fecha para mostrar en gráfico
   */
  const formatearFecha = (fechaStr) => {
    if (!fechaStr) return "";
    const fecha = new Date(fechaStr);
    const dia = fecha.getDate();
    const mes = fecha.toLocaleDateString("es-ES", { month: "short" });
    return `${dia} ${mes}`;
  };

  if (resolviendoTienda) {
    return (
      <div style={styles.loading}>
        <div style={styles.spinner}></div>
        <p style={{ color: isDark ? "#a0a0a0" : "#6b7280" }}>
          Validando sesión y tienda...
        </p>
      </div>
    );
  }

  if (!tiendaId && sinTiendaConfirmada) {
    return (
      <div style={styles.emptyState}>
        <p>⚠️ No se encontró una tienda asociada a tu cuenta</p>
      </div>
    );
  }

  if (!tiendaId) {
    return (
      <div style={styles.loading}>
        {errorResolucionTienda ? null : <div style={styles.spinner}></div>}
        <p style={{ color: isDark ? "#a0a0a0" : "#6b7280" }}>
          {errorResolucionTienda || "Preparando estadísticas..."}
        </p>
      </div>
    );
  }

  return (
    <div style={styles.container} className="stats-section-container">
      {/* Encabezado con filtros */}
      <div style={styles.header}>
        <div>
          <h2 style={{ ...styles.title, color: isDark ? "#fff" : "#1a1a1a" }}>
            📊 Estadísticas de tu Tienda
          </h2>
          <p
            style={{
              ...styles.subtitle,
              color: isDark ? "#a0a0a0" : "#6b7280",
            }}
          >
            Análisis de interacciones y rendimiento
          </p>
        </div>

        {/* Filtros */}
        <div style={styles.filters}>
          <select
            value={periodo}
            onChange={(e) => handlePeriodoChange(e.target.value)}
            style={{
              ...styles.select,
              background: isDark ? "#2d2d2d" : "#fff",
              color: isDark ? "#fff" : "#1a1a1a",
            }}
          >
            <option value="24h">Últimas 24 horas</option>
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="90d">Últimos 90 días</option>
            <option value="1y">Último año</option>
            <option value="custom">Personalizado</option>
          </select>

          {periodo === "custom" && (
            <div style={styles.dateInputs}>
              <input
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                style={{
                  ...styles.dateInput,
                  background: isDark ? "#2d2d2d" : "#fff",
                  color: isDark ? "#fff" : "#1a1a1a",
                }}
                placeholder="Fecha inicio"
              />
              <span style={{ color: isDark ? "#a0a0a0" : "#6b7280" }}>
                hasta
              </span>
              <input
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                style={{
                  ...styles.dateInput,
                  background: isDark ? "#2d2d2d" : "#fff",
                  color: isDark ? "#fff" : "#1a1a1a",
                }}
                placeholder="Fecha fin"
              />
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div style={styles.loading}>
          <div style={styles.spinner}></div>
          <p style={{ color: isDark ? "#a0a0a0" : "#6b7280" }}>
            Cargando estadísticas...
          </p>
        </div>
      ) : (
        <>
          {/* KPIs Principales - Solo métricas de conexión, NO ventas */}
          <div style={styles.kpisGrid} className="metrics-grid">
            {kpis.map((kpi) => (
              <div
                key={kpi.id}
                style={{
                  ...styles.kpiCard,
                  background: isDark ? "#2d2d2d" : "#fff",
                  borderColor: isDark ? "#374151" : "#e5e7eb",
                }}
                className="metric-card"
              >
                <div style={styles.kpiIcon}>{kpi.icono}</div>
                <div style={styles.kpiContent}>
                  <div
                    style={{
                      ...styles.kpiValue,
                      color: isDark ? "#f4d03f" : "#c9a227",
                    }}
                  >
                    {typeof kpi.valor === "string"
                      ? kpi.valor
                      : kpi.valor?.toLocaleString("es-CO")}
                  </div>
                  <div
                    style={{
                      ...styles.kpiLabel,
                      color: isDark ? "#d1d5db" : "#6b7280",
                    }}
                  >
                    {kpi.titulo}
                  </div>
                  {kpi.crecimiento !== undefined && kpi.crecimiento !== 0 && (
                    <div
                      style={{
                        ...styles.kpiCrecimiento,
                        color: kpi.crecimiento >= 0 ? "#10b981" : "#ef4444",
                      }}
                    >
                      {kpi.crecimiento >= 0 ? "↑" : "↓"}{" "}
                      {Math.abs(kpi.crecimiento)}% vs anterior
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Gráfico de Tendencia con Datos Reales por Fecha */}
          {historico.length > 0 && (
            <div
              className="chart-card-mobile"
              style={{
                ...styles.card,
                background: isDark ? "#2d2d2d" : "#fff",
                borderColor: isDark ? "#374151" : "#e5e7eb",
              }}
            >
              <h3
                style={{
                  ...styles.cardTitle,
                  color: isDark ? "#fff" : "#1a1a1a",
                }}
              >
                📈 Actividad en el Tiempo
              </h3>
              <p
                style={{
                  ...styles.cardSubtitle,
                  color: isDark ? "#9ca3af" : "#6b7280",
                }}
              >
                Visualizaciones y contactos por fecha
              </p>

              <ResponsiveContainer width="100%" height={350}>
                <LineChart
                  data={historico.map((day) => ({
                    fecha: formatearFecha(day.fecha),
                    visualizaciones: day.visualizaciones || 0,
                    contactos: day.clicks_whatsapp || 0,
                    compartidos: day.compartidos || 0,
                  }))}
                  margin={
                    isMobile
                      ? { top: 5, right: 5, left: 0, bottom: 5 }
                      : { top: 5, right: 30, left: 20, bottom: 5 }
                  }
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis
                    dataKey="fecha"
                    stroke={isDark ? "#9ca3af" : "#6b7280"}
                    style={{ fontSize: "12px" }}
                  />
                  <YAxis
                    stroke={isDark ? "#9ca3af" : "#6b7280"}
                    style={{ fontSize: "12px" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? "#1a1a1a" : "#fff",
                      border: `1px solid ${isDark ? "#374151" : "#e5e7eb"}`,
                      borderRadius: "8px",
                      color: isDark ? "#fff" : "#1a1a1a",
                    }}
                    labelStyle={{
                      color: isDark ? "#f4d03f" : "#c9a227",
                      fontWeight: "600",
                    }}
                  />
                  <Legend
                    wrapperStyle={{
                      paddingTop: "20px",
                      fontSize: "13px",
                      color: isDark ? "#d1d5db" : "#6b7280",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="visualizaciones"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ fill: "#3b82f6", r: 3 }}
                    activeDot={{ r: 5 }}
                    name="Visualizaciones"
                  />
                  <Line
                    type="monotone"
                    dataKey="contactos"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: "#10b981", r: 3 }}
                    activeDot={{ r: 5 }}
                    name="Contactos WhatsApp"
                  />
                  <Line
                    type="monotone"
                    dataKey="compartidos"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ fill: "#f59e0b", r: 3 }}
                    activeDot={{ r: 5 }}
                    name="Compartidos"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Tablas de Productos Top */}
          <div style={styles.tablesGrid}>
            {/* Más Vistos */}
            <ProductosTable
              title="👁️ Más Vistos"
              productos={productosMasVistos}
              metrica="total_visualizaciones"
              isDark={isDark}
            />

            {/* Más Contactados */}
            <ProductosTable
              title="💬 Más Contactados"
              productos={productosMasContactados}
              metrica="total_clicks_whatsapp"
              isDark={isDark}
            />

            {/* Más Compartidos */}
            <ProductosTable
              title="📤 Más Compartidos"
              productos={productosMasCompartidos}
              metrica="total_compartidos"
              isDark={isDark}
            />
          </div>
        </>
      )}

      {/* Modal de Error */}
      <ProfessionalModal
        isOpen={errorModal.isOpen}
        onClose={cerrarModalError}
        title={errorModal.title}
        description={errorModal.message}
        type={errorModal.type}
        primaryButton={{
          label: errorModal.title.includes("Sesión expirada")
            ? "Ir al Login"
            : "Entendido",
          onClick: cerrarModalError,
        }}
      />
    </div>
  );
}

/**
 * Componente de tabla de productos
 */
function ProductosTable({ title, productos, metrica, isDark }) {
  if (!productos || productos.length === 0) {
    return (
      <div
        style={{
          ...styles.card,
          background: isDark ? "#2d2d2d" : "#fff",
          borderColor: isDark ? "#374151" : "#e5e7eb",
        }}
      >
        <h3 style={{ ...styles.cardTitle, color: isDark ? "#fff" : "#1a1a1a" }}>
          {title}
        </h3>
        <p
          style={{ ...styles.emptyText, color: isDark ? "#6b7280" : "#9ca3af" }}
        >
          No hay datos disponibles
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        ...styles.card,
        background: isDark ? "#2d2d2d" : "#fff",
        borderColor: isDark ? "#374151" : "#e5e7eb",
      }}
    >
      <h3 style={{ ...styles.cardTitle, color: isDark ? "#fff" : "#1a1a1a" }}>
        {title}
      </h3>
      <div style={styles.tableContainer}>
        {productos.map((producto, index) => (
          <div
            key={producto.id}
            style={{
              ...styles.tableRow,
              borderColor: isDark ? "#374151" : "#f3f4f6",
            }}
          >
            <span
              style={{
                ...styles.tableRank,
                color: isDark ? "#f4d03f" : "#c9a227",
              }}
            >
              #{index + 1}
            </span>
            <span
              style={{
                ...styles.tableName,
                color: isDark ? "#fff" : "#1a1a1a",
              }}
            >
              {producto.nombre}
            </span>
            <span
              style={{
                ...styles.tableValue,
                color: isDark ? "#10b981" : "#059669",
              }}
            >
              {producto[metrica]?.toLocaleString("es-CO")}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Estilos
const styles = {
  container: {
    padding: "2rem",
    maxWidth: "1400px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "2rem",
    flexWrap: "wrap",
    gap: "1rem",
  },
  title: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "600",
  },
  subtitle: {
    margin: "0.5rem 0 0 0",
    fontSize: "14px",
  },
  filters: {
    display: "flex",
    gap: "1rem",
    alignItems: "center",
    flexWrap: "wrap",
  },
  select: {
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    border: "2px solid var(--color-border-primary)",
    fontSize: "14px",
    fontWeight: "500",
    cursor: "pointer",
    outline: "none",
  },
  dateInputs: {
    display: "flex",
    gap: "0.5rem",
    alignItems: "center",
  },
  dateInput: {
    padding: "0.5rem",
    borderRadius: "6px",
    border: "2px solid var(--color-border-primary)",
    fontSize: "13px",
  },
  loading: {
    textAlign: "center",
    padding: "4rem",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "4px solid #e5e7eb",
    borderTop: "4px solid #c9a227",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  kpisGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem",
  },
  kpiCard: {
    padding: "1.5rem",
    borderRadius: "12px",
    border: "2px solid",
    display: "flex",
    gap: "1rem",
    alignItems: "center",
    transition: "all 0.3s ease",
    cursor: "pointer",
  },
  kpiIcon: {
    fontSize: "2.5rem",
  },
  kpiContent: {
    flex: 1,
  },
  kpiValue: {
    fontSize: "28px",
    fontWeight: "700",
    marginBottom: "0.25rem",
  },
  kpiLabel: {
    fontSize: "13px",
    fontWeight: "500",
  },
  kpiDescripcion: {
    fontSize: "11px",
    marginTop: "0.25rem",
    lineHeight: "1.3",
  },
  kpiCrecimiento: {
    fontSize: "12px",
    fontWeight: "600",
    marginTop: "0.5rem",
  },
  card: {
    padding: "1.5rem",
    borderRadius: "12px",
    border: "2px solid",
    marginBottom: "1.5rem",
  },
  cardTitle: {
    margin: "0 0 1rem 0",
    fontSize: "18px",
    fontWeight: "600",
  },
  chartPlaceholder: {
    padding: "3rem",
    textAlign: "center",
    background: "rgba(201, 162, 39, 0.05)",
    borderRadius: "8px",
  },
  tablesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "1.5rem",
  },
  tableContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  tableRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.75rem",
    borderBottom: "1px solid",
    gap: "0.5rem",
  },
  tableRank: {
    fontSize: "16px",
    fontWeight: "700",
    minWidth: "35px",
  },
  tableName: {
    flex: 1,
    fontSize: "14px",
    fontWeight: "500",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  tableValue: {
    fontSize: "16px",
    fontWeight: "700",
  },
  emptyState: {
    textAlign: "center",
    padding: "4rem",
    color: "#6b7280",
  },
  emptyText: {
    textAlign: "center",
    padding: "2rem",
    fontSize: "14px",
  },
};
