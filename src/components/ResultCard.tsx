/**
 * Componente de tarjeta de resultado
 * Gárate Hermanos - Salida de Planta
 * 
 * Muestra el resultado de un registro (éxito, rechazado o error)
 */

import React from "react";
import { View, StyleSheet, Text, TouchableWithoutFeedback, Image } from "react-native";
import { COLORS, THEME } from "../constants";

/**
 * Interfaz para los props del ResultCard
 */
interface ResultCardProps {
  titulo: string;
  mensaje: string;
  codigoQR?: string;
  fecha?: string;
  hora?: string;
  mostrarRetorno?: boolean;
  onRetorno?: () => void;
  tipo?: "success" | "rejected" | "error";
  mostrarBotones?: boolean;
  onReintentar?: () => void;
}

/**
 * Componente de tarjeta de resultado
 */
const ResultCard: React.FC<ResultCardProps> = ({
  titulo,
  mensaje,
  codigoQR,
  fecha,
  hora,
  mostrarRetorno,
  onRetorno,
  tipo = "success",
  mostrarBotones,
  onReintentar,
}) => {
  // Color según el tipo
  const colorFondo = {
    success: COLORS.verdePrincipal,
    rejected: COLORS.error,
    error: COLORS.error,
  }[tipo] || COLORS.verdePrincipal;
  
  const colorTexto = {
    success: "#FFFFFF",
    rejected: "#FFFFFF",
    error: "#FFFFFF",
  }[tipo] || "#FFFFFF";

  return (
    <View style={styles.tarjeta}>
      {/* Encabezado con título y tipo */}
      <View style={styles.cabecera}>
        <Text style={styles.titulo}>{titulo}</Text>
      </View>
      
      {/* Cuerpo de la tarjeta */}
      <View style={styles.cuerpo}>
        {/* Código QR si está disponible */}
        {codigoQR && (
          <View style={styles.grupoInformacion}>
            <Text style={styles.label}>Código QR</Text>
            <Text style={styles.valor}>{codigoQR}</Text>
          </View>
        )}
        
        {/* Fecha y hora */}
        {fecha && hora && (
          <View style={styles.grupoInformacion}>
            <Text style={styles.label}>Fecha</Text>
            <Text style={styles.valor}>{fecha}</Text>
            <Text style={styles.label2}>${hora}</Text>
          </View>
        )}
        
        {/* Mensaje de la API */}
        <Text style={styles.mensaje}>{mensaje}</Text>
      </View>
      
      {/* Acciones */}
      <View style={styles.acciones}>
        {mostrarRetorno && onRetorno && (
          <TouchableWithoutFeedback style={styles.botonRetorno} onPress={onRetorno}>
            <Text style={styles.textoBoton}>Regresar al escáner</Text>
          </TouchableWithoutFeedback>
        )}
        
        {mostrarBotones && onReintentar && (
          <TouchableWithoutFeedback style={styles.botonReintentar} onPress={onReintentar}>
            <Text style={styles.textoBoton}>Reintentar</Text>
          </TouchableWithoutFeedback>
        )}
      </View>
    </View>
  );
};

// Estilos
const styles = StyleSheet.create({
  tarjeta: {
    width: "100%",
    maxWidth: 350,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: THEME.borderRadius.medio,
    overflow: "hidden",
    marginHorizontal: 20,
    marginVertical: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cabecera: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.grisFondo,
  },
  titulo: {
    color: COLORS.verdePrincipal,
    fontSize: THEME.tipografia.h3,
    fontWeight: "bold",
  },
  cuerpo: {
    padding: 15,
  },
  grupoInformacion: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  label: {
    color: COLORS.negro,
    fontSize: 12,
    fontWeight: "500",
  },
  valor: {
    color: COLORS.negro,
    fontSize: 14,
    fontWeight: "300",
  },
  label2: {
    marginLeft: 4,
    color: COLORS.grisFondo,
    fontSize: 10,
  },
  mensaje: {
    color: COLORS.negro,
    fontSize: 14,
    marginBottom: 10,
    lineHeight: 20,
  },
  acciones: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: COLORS.grisFondo,
    display: "flex",
    justifyContent: "flex-end",
  },
  botonRetorno: {
    marginRight: 10,
  },
  botonReintentar: {
    marginLeft: 10,
  },
  textoBoton: {
    color: COLORS.verdePrincipal,
    fontSize: 14,
  },
});

export default ResultCard;