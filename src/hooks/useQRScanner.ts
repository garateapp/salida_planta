import { useEffect, useRef, useCallback, useState } from "react";
import { useCameraPermissions } from "expo-camera";
import { createAudioPlayer, type AudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";

import { validarQR, QR_VALIDATION_RESULT } from "../utils/qrValidator";
import { enviarSalidaPlanta, EnvioResultado } from "../services/salidaPlantaApi";
import { historyRepository } from "../repositories/historyRepository";
import { EXPO_PUBLIC_AUTO_RETURN_SECONDS } from "../constants";
import { RegistroHistorial, ErrorCode } from "../types/api";

export type EstadoScanner = "idle" | "reading" | "processing" | "success" | "rejected" | "error";

export interface UseQRScannerReturn {
  // Estado
  estado: EstadoScanner;
  codigoQR: string | null;
  hayPermisoDeCamara: boolean;
  isLinternaEncendida: boolean;
  /** Mensaje real devuelto por la API (message) o por el error de red */
  mensajeResultado: string;

  // Métodos
  solicitarPermiso: () => Promise<boolean>;
  alternarLinterna: () => Promise<void>;
  procesarQR: (codigo: string) => Promise<void>;
  cancelarOperacion: () => void;

  // UI helpers
  estilosMarco: Record<string, any>;
  textoInstruccion: string;
}

export function useQRScanner(): UseQRScannerReturn {
  const [estado, setEstado] = useState<EstadoScanner>("idle");
  const [codigoQR, setCodigoQR] = useState<string | null>(null);
  const [hayPermisoDeCamara, setHayPermisoDeCamara] = useState<boolean>(false);
  const [isLinternaEncendida, setIsLinternaEncendida] = useState<boolean>(false);
  const [mensajeResultado, setMensajeResultado] = useState<string>("");

  const router = useRouter();

  // Refs para evitar lecturas simultáneas
  const procesandoRef = useRef<boolean>(false);
  const ultimaLecturaRef = useRef<Date | null>(null);
  const ultimoCodigoRef = useRef<string | null>(null);

  // Referencia de audio (un solo player reutilizable)
  const sonidoExitoPlayerRef = useRef<AudioPlayer | null>(null);
  const sonidoErrorPlayerRef = useRef<AudioPlayer | null>(null);

  // Configuración de protección contra lecturas duplicadas
  // Mientras dura el enfriamiento el mismo QR no se vuelve a procesar:
  // evita que los escaneos repetidos (varios por frame) golpeen la API
  // y la segunda llamada sea rechazada por MARCA_DEMASIADO_PRONTO (409).
  const UMBRAL_DUPLICADO_MS = 5000; // 5s entre lecturas iguales

  // Permisos de cámara usando el hook nuevo de Expo SDK 58+
  const [permissionStatus, requestPermission] = useCameraPermissions();

  // Cargar sonidos al inicializar
  useEffect(() => {
    const cargarSonidos = async () => {
      try {
        // Crear players de audio usando createAudioPlayer
        const sonidoExito = createAudioPlayer(
          require("../../assets/sounds/adios_VaYq3iy.mp3")
        );
        sonidoExito.volume = 0.8;
        sonidoExitoPlayerRef.current = sonidoExito;

        // Crear player de error usando createAudioPlayer
        const sonidoError = createAudioPlayer(
          require("../../assets/sounds/adios_VaYq3iy.mp3")
        );
        sonidoError.volume = 0.6;
        sonidoErrorPlayerRef.current = sonidoError;
      } catch (error) {
        console.error("Error cargando sonidos:", error);
      }
    };

    cargarSonidos();

    return () => {
      // Limpiar players al desmontar
      if (sonidoExitoPlayerRef.current) {
        sonidoExitoPlayerRef.current.pause();
        sonidoExitoPlayerRef.current = null;
      }
      if (sonidoErrorPlayerRef.current) {
        sonidoErrorPlayerRef.current.pause();
        sonidoErrorPlayerRef.current = null;
      }
    };
  }, []);

  // Solicitar permiso de cámara
  const solicitarPermiso = useCallback(async (): Promise<boolean> => {
    try {
      // Si ya tiene permiso granted, no volver a solicitar
      if (permissionStatus?.status === "granted") {
        setHayPermisoDeCamara(true);
        return true;
      }

      // Solicitar permiso al usuario
      const result = await requestPermission();
      // result es un PermissionResponse, su campo status es string
      setHayPermisoDeCamara(result.status === "granted");
      return result.status === "granted";
    } catch (error) {
      console.error("Error al solicitar permiso de cámara:", error);
      setHayPermisoDeCamara(false);
      return false;
    }
  }, [requestPermission, permissionStatus]);

  // Alternar linterna
  const alternarLinterna = useCallback(async (): Promise<void> => {
    if (!hayPermisoDeCamara) return;

    try {
      setIsLinternaEncendida((prev) => !prev);
    } catch (error) {
      console.error("Error al alternar linterna:", error);
    }
  }, [hayPermisoDeCamara]);

  // Reproducir sonido de éxito
  const reproducirSonidoExito = useCallback(async (): Promise<void> => {
    try {
      if (sonidoExitoPlayerRef.current) {
        sonidoExitoPlayerRef.current.seekTo(0).catch(() => {});
        sonidoExitoPlayerRef.current.play();
      }
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (error) {
      console.error("Error reproduciendo sonido de éxito:", error);
    }
  }, []);

  // Reproducir sonido de error
  const reproducirSonidoError = useCallback(async (): Promise<void> => {
    try {
      if (sonidoErrorPlayerRef.current) {
        sonidoErrorPlayerRef.current.seekTo(0).catch(() => {});
        sonidoErrorPlayerRef.current.play();
      }
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } catch (error) {
      console.error("Error reproduciendo sonido de error:", error);
    }
  }, []);

  // Procesar un código QR leído
  const procesarQR = useCallback(
    async (codigo: string) => {
      // Si ya hay un procesamiento en curso, ignorar
      if (procesandoRef.current) {
        return;
      }

      // Validar el QR usando utilidades
      const validacion = validarQR(codigo);

      if (validacion.tipo !== QR_VALIDATION_RESULT.VALIDO) {
        setEstado("error");
        setCodigoQR(null);
        // Auto-return after error
        setTimeout(() => {
          setEstado("idle");
          setCodigoQR(null);
          procesandoRef.current = false;
        }, EXPO_PUBLIC_AUTO_RETURN_SECONDS * 1000);
        return;
      }

      // Verificar protección contra lecturas duplicadas del mismo código.
      // La cámara dispara onBarcodeScanned varias veces por segundo; sin este
      // guard el primer envío guarda el registro y el siguiente rebota como
      // duplicado (409), mostrando "registro rechazado".
      if (
        ultimoCodigoRef.current === validacion.codigoLimpio &&
        ultimaLecturaRef.current &&
        Date.now() - ultimaLecturaRef.current.getTime() < UMBRAL_DUPLICADO_MS
      ) {
        return; // Mismo QR en ventana de enfriamiento: ignorar
      }

      // Marcar que estamos procesando (lock hasta que la API responda)
      procesandoRef.current = true;
      setEstado("processing");
      setMensajeResultado("");
      setCodigoQR(validacion.codigoLimpio);

      // Guardar código y tiempo para protección contra duplicados
      ultimoCodigoRef.current = validacion.codigoLimpio;
      ultimaLecturaRef.current = new Date();

      try {
        // Enviar al endpoint API
        const resultado: EnvioResultado = await enviarSalidaPlanta(
          validacion.codigoLimpio
        );

        if (resultado.éxito && resultado.respuesta) {
          // Registro exitoso (HTTP 201)
          const datos = resultado.respuesta.data;

          setEstado("success");

          // Guardar en historial local
          const registro: Omit<RegistroHistorial, "fecha_operacion"> = {
            codigo_qr: datos.codigo_qr,
            estado: "success",
            mensaje: resultado.respuesta.message,
            http_status: 201,
            api_record_id: datos.id,
            marcado_en: datos.marcado_en,
            proxima_marca_permitida: null,
            ultima_salida: null,
          };
          await historyRepository.guardar(registro);

          // Efectos de feedback éxito
          await reproducirSonidoExito();

          // Regresar al escáner después de intervalo configurable
          setTimeout(() => {
            setEstado("idle");
            setCodigoQR(null);
            procesandoRef.current = false;
          }, EXPO_PUBLIC_AUTO_RETURN_SECONDS * 1000);
        } else {
          // Error en el registro (rejected o error)
          const datosRespuesta = resultado.respuesta;
          const errorInfo = resultado.error;

          setEstado("rejected");

          // Determinar campos para el historial
          let estadoHistorial: RegistroHistorial["estado"] = "rejected";
          let httpStatus: number | null = null;
          let mensajeHistorial = errorInfo?.mensaje || "Error desconocido";
          let apiRecordId: number | null = null;
          let marcadoEn: string | null = null;
          let proximaMarca: string | null = null;
          let ultimaSalida: string | null = null;

          if (datosRespuesta && !datosRespuesta.ok) {
            mensajeHistorial = datosRespuesta.message;
            if (datosRespuesta.error_code === ErrorCode.MARCA_DEMASIADO_PRONTO) {
              proximaMarca = datosRespuesta.proxima_marca_permitida || null;
              ultimaSalida = datosRespuesta.ultima_salida || null;
            }
          }

          // Exponer a la UI el mensaje real de la API (p. ej. el motivo 409)
          setMensajeResultado(mensajeHistorial);

          if (errorInfo?.esErrorConexion) {
            estadoHistorial = "error";
            httpStatus = null;
          } else {
            httpStatus = 404; // Default para rechazos de API
          }

          // Guardar intento en historial local
          const registro: Omit<RegistroHistorial, "fecha_operacion"> = {
            codigo_qr: validacion.codigoLimpio,
            estado: estadoHistorial,
            mensaje: mensajeHistorial,
            http_status: httpStatus,
            api_record_id: apiRecordId,
            marcado_en: marcadoEn,
            proxima_marca_permitida: proximaMarca,
            ultima_salida: ultimaSalida,
          };
          await historyRepository.guardar(registro);

          // Efectos de feedback error
          await reproducirSonidoError();

          // Regresar al escáner después de intervalo configurable
          setTimeout(() => {
            setEstado("idle");
            setCodigoQR(null);
            procesandoRef.current = false;
          }, EXPO_PUBLIC_AUTO_RETURN_SECONDS * 1000);
        }
      } catch (error) {
        // Error de comunicación (no se pudo enviar la petición)
        setEstado("error");
        setMensajeResultado("No fue posible conectar con el servidor. Intenta nuevamente.");

        // Guardar error en historial
        const registro: Omit<RegistroHistorial, "fecha_operacion"> = {
          codigo_qr: validacion.codigoLimpio,
          estado: "error",
          mensaje: "No fue posible conectar con el servidor. Intenta nuevamente.",
          http_status: null,
          api_record_id: null,
          marcado_en: null,
          proxima_marca_permitida: null,
          ultima_salida: null,
        };
        await historyRepository.guardar(registro);

        // Emitir sonido/vibración de error
        await reproducirSonidoError();

        // Regresar al escáner
        setTimeout(() => {
          setEstado("idle");
          setCodigoQR(null);
          procesandoRef.current = false;
        }, EXPO_PUBLIC_AUTO_RETURN_SECONDS * 1000);
      }
    },
    [reproducirSonidoExito, reproducirSonidoError]
  );

  // Cancelar operación actual (cuando no se ha enviado la petición)
  const cancelarOperacion = useCallback(() => {
    setEstado("idle");
    setCodigoQR(null);
    procesandoRef.current = false;
  }, []);

  // Calcular estilos del Marco basados en el estado
  const estilosMarco = {
    backgroundColor: estado === "reading" ? "#8DAD2D" : "transparent",
    borderColor:
      estado === "success"
        ? "#8DAD2D"
        : estado === "rejected" || estado === "error"
          ? "#D0021B"
          : "#8DAD2D",
    borderWidth: 2,
  };

  // Texto de instrucción basado en el estado
  const textoInstruccion: Record<EstadoScanner, string> = {
    idle: "Enfoca el código QR de la tarjeta",
    reading: "QR detectado - Procesando...",
    processing: "Procesando salida de planta...",
    success: "¡Salida registrada! Regresando al escáner...",
    rejected: mensajeResultado || "Revisa el código e inténtalo nuevamente",
    error: mensajeResultado || "Error de conexión. Intenta nuevamente",
  };

  return {
    estado,
    codigoQR,
    hayPermisoDeCamara,
    isLinternaEncendida,
    mensajeResultado,
    solicitarPermiso,
    alternarLinterna,
    procesarQR,
    cancelarOperacion,
    estilosMarco,
    textoInstruccion: textoInstruccion[estado],
  };
}