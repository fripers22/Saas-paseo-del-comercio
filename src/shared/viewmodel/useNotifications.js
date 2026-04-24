/**
 * useNotifications - Hook de viewmodel para gestión de notificaciones
 *
 * Responsabilidades:
 * - Cargar notificaciones del usuario
 * - Conectar con SSE para notificaciones en tiempo real
 * - Marcar notificaciones como leídas
 * - Eliminar notificaciones
 * - Gestionar invitaciones de organización (aceptar/rechazar)
 * - Exponer estados y funciones para la UI
 *
 * NO hace:
 * - Lógica de negocio (solo llama a endpoints de API)
 * - Acceso directo a Supabase
 * - Renderizado de UI
 *
 * @created Activity #11 - TAREA-02 Sprint 2
 */

import { useState, useEffect, useRef, useCallback } from "react";

export function useNotifications(dbUser, clerkUser) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const eventSourceRef = useRef(null);
  const sseErrorLoggedRef = useRef(false);

  /**
   * Cargar notificaciones desde la API
   */
  const fetchNotifications = useCallback(async () => {
    if (!clerkUser) {
      setNotifications([]);
      setUnreadCount(0);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch("/api/notificaciones?limit=10", {
        signal: controller.signal,
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        console.warn("API no devuelve JSON");
        setNotifications([]);
        return;
      }

      if (response.ok) {
        const result = await response.json();
        setNotifications(result.notificaciones || []);
        setUnreadCount(result.no_leidas || 0);
      } else {
        console.warn("Error al cargar notificaciones:", response.status);
        setNotifications([]);
      }
    } catch (error) {
      if (error?.name === "AbortError") {
        console.warn("Timeout al cargar notificaciones");
      } else {
        console.warn("Error al cargar notificaciones:", error.message);
      }
      setNotifications([]);
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  }, [clerkUser]);

  /**
   * Marcar una notificación como leída
   */
  const markAsRead = async (notificationId) => {
    try {
      const response = await fetch(`/api/notificaciones/${notificationId}`, {
        method: "PUT",
      });

      if (response.ok) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, leida: true } : n,
          ),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error("Error al marcar notificación como leída:", error);
    }
  };

  /**
   * Marcar todas las notificaciones como leídas
   */
  const markAllAsRead = async () => {
    try {
      const response = await fetch("/api/notificaciones", {
        method: "PUT",
      });

      if (response.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, leida: true })));
        setUnreadCount(0);
      }
    } catch (error) {
      console.error("Error al marcar todas como leídas:", error);
    }
  };

  /**
   * Eliminar una notificación
   */
  const deleteNotification = async (notificationId) => {
    try {
      const response = await fetch(`/api/notificaciones/${notificationId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (result.success) {
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } else {
        console.error("Error al eliminar notificación:", result.error);
      }
    } catch (error) {
      console.error("Error al eliminar notificación:", error);
    }
  };

  /**
   * Verificar si el usuario ya pertenece a una organización
   */
  const checkExistingMembership = async () => {
    if (!dbUser) return { hasOrganization: false };

    try {
      // Verificar membresías como miembro
      const checkResponse = await fetch(
        `/api/organizaciones/miembros/by-usuario?usuario_id=${dbUser.id}`,
      );

      if (checkResponse.ok) {
        const { data: memberships } = await checkResponse.json();
        const activeMembership = memberships?.find(
          (m) => m.estado === "Activo",
        );

        // Verificar si es propietario
        const ownerCheckResponse = await fetch(
          `/api/organizaciones/by-anfitrion?anfitrion_id=${dbUser.id}`,
        );
        const ownerData = ownerCheckResponse.ok
          ? await ownerCheckResponse.json()
          : null;
        const isOwner = ownerData?.success && ownerData?.data;

        if (activeMembership || isOwner) {
          return {
            hasOrganization: true,
            type: activeMembership ? "member" : "owner",
          };
        }
      }

      return { hasOrganization: false };
    } catch (error) {
      console.error("Error al verificar membresías existentes:", error);
      return { hasOrganization: false };
    }
  };

  /**
   * Aceptar invitación a organización
   */
  const acceptInvitation = async (organizacionId, miembroId) => {
    try {
      const response = await fetch(
        `/api/organizaciones/${organizacionId}/miembros/${miembroId}/aceptar`,
        {
          method: "PUT",
        },
      );

      if (response.ok) {
        await fetchNotifications();
        return { success: true };
      } else {
        const error = await response.json();
        return {
          success: false,
          message: error.message || "No se pudo aceptar la invitación.",
        };
      }
    } catch (error) {
      console.error("Error al aceptar invitación:", error);
      return {
        success: false,
        message: "Error de conexión al procesar la invitación.",
      };
    }
  };

  /**
   * Rechazar invitación a organización
   */
  const rejectInvitation = async (organizacionId, miembroId) => {
    try {
      const response = await fetch(
        `/api/organizaciones/${organizacionId}/miembros/${miembroId}/rechazar`,
        {
          method: "PUT",
        },
      );

      if (response.ok) {
        await fetchNotifications();
        return { success: true };
      } else {
        const error = await response.json();
        return {
          success: false,
          message: error.message || "No se pudo rechazar la invitación.",
        };
      }
    } catch (error) {
      console.error("Error al rechazar invitación:", error);
      return {
        success: false,
        message: "Error de conexión al procesar la invitación.",
      };
    }
  };

  /**
   * Conectar con SSE para notificaciones en tiempo real
   */
  useEffect(() => {
    if (!dbUser || !clerkUser) return;

    sseErrorLoggedRef.current = false;

    const eventSource = new EventSource("/api/notificaciones/stream");
    eventSourceRef.current = eventSource;

    eventSource.addEventListener("open", () => {
      sseErrorLoggedRef.current = false;
    });

    eventSource.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);

        switch (data.type) {
          case "count":
            setUnreadCount(data.count);
            break;

          case "new_notification":
            setUnreadCount(data.count);
            break;

          default:
            break;
        }

        sseErrorLoggedRef.current = false;
      } catch (error) {
        console.error("❌ [SSE] Error parsing mensaje:", error);
      }
    });

    eventSource.addEventListener("error", () => {
      const state = eventSource.readyState;

      // CONNECTING es normal durante reintentos automáticos de SSE.
      if (state === EventSource.CONNECTING) {
        if (!sseErrorLoggedRef.current) {
          console.warn("⚠️ [SSE] Conexión inestable, reintentando...");
          sseErrorLoggedRef.current = true;
        }
        return;
      }

      if (!sseErrorLoggedRef.current) {
        console.warn(
          "⚠️ [SSE] Conexión cerrada, se desactiva stream en esta sesión.",
        );
        sseErrorLoggedRef.current = true;
      }

      if (state === EventSource.CLOSED) {
        eventSource.close();
        if (eventSourceRef.current === eventSource) {
          eventSourceRef.current = null;
        }
      }
    });

    return () => {
      if (eventSource) {
        eventSource.close();
      }

      if (eventSourceRef.current === eventSource) {
        eventSourceRef.current = null;
      }
    };
  }, [dbUser, clerkUser]);

  return {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    checkExistingMembership,
    acceptInvitation,
    rejectInvitation,
  };
}
