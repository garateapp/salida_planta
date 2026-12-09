/**
 * Componente de overlay para el lector QR
 * Gárate Hermanos - Salida de Planta
 *
 * Muestra el marco de lectura, instrucciones y controles visuales.
 * Componente puro de UI: recibe estado y callbacks via props.
 */

import React from "react";
import { View, StyleSheet, Dimensions, TouchableWithoutFeedback,Text } from "react-native";
import { COLORS, THEME } from "../constants";

// Dimensiones de la pantalla
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Ancho del marco de escaneo (aproximadamente 70% de la pantalla)
const FRAME_WIDTH = Math.round(SCREEN_WIDTH * 0.7);
const FRAME_HEIGHT = Math.round(FRAME_WIDTH * 9 / 16); // Ratio 16:9

// Margen interno del marco
const MARGIN_INTERNAL = 24;

// Estilos del overlay
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  frame: {
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
    borderWidth: 4,
    borderColor: "#8DAD2D",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 24,
    position: "relative",
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  maskTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: FRAME_WIDTH / 2,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  maskTopRight: {
    position: "absolute",
    top: 0,
    left: FRAME_WIDTH / 2,
    right: 0,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  maskBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: FRAME_WIDTH / 2,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  maskBottomRight: {
    position: "absolute",
    bottom: 0,
    left: FRAME_WIDTH / 2,
    right: 0,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  maskLeft: {
    position: "absolute",
    top: MARGIN_INTERNAL,
    bottom: MARGIN_INTERNAL,
    left: 0,
    width: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  maskRight: {
    position: "absolute",
    top: MARGIN_INTERNAL,
    bottom: MARGIN_INTERNAL,
    right: 0,
    width: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  // Cuadrantes de las esquinas (para dar la sensación de marco esquinado)
  cornerTopLeft: {
    position: "absolute",
    top: 0,
    left: 0,
    width: MARGIN_INTERNAL,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  cornerTopRight: {
    position: "absolute",
    top: 0,
    right: 0,
    width: MARGIN_INTERNAL,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  cornerBottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: MARGIN_INTERNAL,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: MARGIN_INTERNAL,
    height: MARGIN_INTERNAL,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
  },
  // Línea animada que cruza el marco
  scanningLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: "#8DAD2D",
  },
  // Texto de instrucción
  instruccion: {
    marginTop: 24,
    color: "#FFFFFF",
    fontSize: THEME.tipografia.body,
    textAlign: "center",
    fontWeight: "600",
    paddingHorizontal: 16,
  },
  // Controles de linterna
  controlLinterna: {
    position: "absolute",
    bottom: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  botonLinterna: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  textoLinterna: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.caption,
    fontWeight: "600",
  },
  // Contenedor del estado de procesamiento
  procesandoContainer: {
    position: "absolute",
    bottom: 120,
    alignItems: "center",
    width: "100%",
  },
  textoProcesando: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.h3,
    fontWeight: "bold",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  // Botón volver al inicio
  botonVolver: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
  },
  touchVolver: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  textoVolver: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.caption,
    fontWeight: "600",
  },
});

/**
 * Props del componente ScanOverlay
 */
interface ScanOverlayProps {
  textoInstruccion: string;
  estiloMarco: Record<string, any>;
  onToggleLinterna: () => void;
  isLinternaEncendida: boolean;
  mostrarProcesando?: boolean;
  textoProcesando?: string;
  /** Mensaje real de la API (visible cuando hay rechazo/error) */
  mensajeResultado?: string;
  onVolver?: () => void;
}

/**
 * Componente overlay para el lector QR
 */
const ScanOverlay: React.FC<ScanOverlayProps> = ({
  textoInstruccion,
  estiloMarco,
  onToggleLinterna,
  isLinternaEncendida,
  mostrarProcesando = false,
  textoProcesando = "Procesando...",
  mensajeResultado,
  onVolver,
}) => {
  return (
    <View style={styles.container}>
      {/* Botón volver al inicio */}
      {onVolver && (
        <View style={styles.botonVolver}>
          <TouchableWithoutFeedback onPress={onVolver}>
            <View style={styles.touchVolver}>
              <Text style={styles.textoVolver}>Volver</Text>
            </View>
          </TouchableWithoutFeedback>
        </View>
      )}

      {/* Marco de escaneo */}
      <View style={[styles.frame, estiloMarco]}>
        {/* Capa superior */}
        <View style={styles.maskTop} />
        <View style={styles.maskTopRight} />

        {/* Capa inferior */}
        <View style={styles.maskBottom} />
        <View style={styles.maskBottomRight} />

        {/* Lados */}
        <View style={styles.maskLeft} />
        <View style={styles.maskRight} />

        {/* Esquinas */}
        <View style={styles.cornerTopLeft} />
        <View style={styles.cornerTopRight} />
        <View style={styles.cornerBottomLeft} />
        <View style={styles.cornerBottomRight} />

        {/* Línea de escaneo animada */}
        <View style={[styles.scanningLine, { borderColor: estiloMarco.borderColor }]} />
      </View>

      {/* Estado de procesamiento */}
      {mostrarProcesando && (
        <View style={styles.procesandoContainer}>
          <Text style={styles.textoProcesando}>{textoProcesando}</Text>
        </View>
      )}

      {/* Mensaje de resultado (mostrado cuando hay rechazo o éxito) */}
      {!mostrarProcesando && mensajeResultado && (
        <Text
          style={{
            color: mensajeResultado.includes("rechazado") ||
            mensajeResultado.includes("error")
              ? COLORS.error
              : COLORS.verdePrincipal,
            fontSize: THEME.tipografia.body,
            textAlign: "center",
            marginBottom: 16,
            paddingTop: 8,
          }}
        >
          {mensajeResultado}
        </Text>
      )}

      {/* Instrucción */}
      <View style={styles.instruccion}>
        <Text>{textoInstruccion}</Text>
      </View>

      {/* Controles de linterna */}
      <View style={styles.controlLinterna}>
        <TouchableWithoutFeedback onPress={onToggleLinterna}>
          <View style={styles.botonLinterna}>
            <Text style={styles.textoLinterna}>
              {isLinternaEncendida ? "Linterna: On" : "Linterna: Off"}
            </Text>
          </View>
        </TouchableWithoutFeedback>
      </View>
    </View>
  );
};

export default ScanOverlay;
