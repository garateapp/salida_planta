/**
 * Configuración centralizada de la aplicación Salida de Planta
 * Gárate Hermanos
 */

export const EXPO_PUBLIC_API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL || "https://proveedores.garatehermanos.cl/api/v1";

export const EXPO_PUBLIC_API_TIMEOUT = 15000; // 15 segundos

export const EXPO_PUBLIC_AUTO_RETURN_SECONDS = 2; // Segundos antes de regresar al escáner

export const EXPO_PUBLIC_MAX_HISTORY_RECORDS = 2000; // Máximo de registros en historial local

export const API_ENDPOINT = {
  SALIDA_PLANTA: "/salida-planta",
};

// Tiempo mínimo entre marcas en minutos (definido por el backend: 6 horas)
export const MINIMUM_BRAND_INTERVAL_MINUTES = 360;