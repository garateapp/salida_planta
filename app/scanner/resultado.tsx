/**
 * Pantalla de resultado del escaneo QR
 * Gárate Hermanos - Salida de Planta
 *
 * Muestra el resultado del registro (éxito, rechazado o error)
 * y retorna automáticamente al escáner después de un intervalo.
 */

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { COLORS, THEME } from "@/constants";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F2",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: "#FFFFFF",
    borderRadius: THEME.borderRadius.grande,
    padding: 28,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  icono: {
    fontSize: 56,
    marginBottom: 20,
  },
  titulo: {
    fontSize: THEME.tipografia.h2,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: THEME.tipografia.body,
    textAlign: "center",
    color: "#666666",
    marginBottom: 24,
    lineHeight: 22,
  },
  grupoDato: {
    width: "100%",
    marginBottom: 12,
    alignItems: "center",
  },
  label: {
    fontSize: THEME.tipografia.caption,
    color: "#888888",
    marginBottom: 4,
  },
  valor: {
    fontSize: THEME.tipografia.h3,
    fontWeight: "600",
    textAlign: "center",
  },
  codigoQR: {
    fontSize: 20,
    fontWeight: "bold",
    color: COLORS.negro,
    letterSpacing: 1,
  },
  mensaje: {
    fontSize: THEME.tipografia.body,
    textAlign: "center",
    color: "#333333",
    marginBottom: 24,
    lineHeight: 22,
  },
  btnContainer: {
    width: "100%",
  },
  btnVolver: {
    paddingVertical: 14,
    backgroundColor: COLORS.verdePrincipal,
    borderRadius: 30,
    alignItems: "center",
    elevation: 3,
  },
  textoBtnVolver: {
    color: "#FFFFFF",
    fontSize: THEME.tipografia.body,
    fontWeight: "bold",
  },
  btnReintentar: {
    marginTop: 12,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: COLORS.verdePrincipal,
    borderRadius: 30,
    alignItems: "center",
  },
  textoBtnReintentar: {
    color: COLORS.verdePrincipal,
    fontSize: THEME.tipografia.body,
    fontWeight: "bold",
  },
});

type TipoResultado = "success" | "rejected" | "error";

const CONFIG_RESULTADO: Record<TipoResultado, { icono: string; titulo: string; colorTitulo: string }> = {
  success: {
    icono: "✅",
    titulo: "SALIDA REGISTRADA",
    colorTitulo: COLORS.verdePrincipal,
  },
  rejected: {
    icono: "⚠️",
    titulo: "REGISTRO RECHAZADO",
    colorTitulo: COLORS.error,
  },
  error: {
    icono: "❌",
    titulo: "ERROR DE CONEXIÓN",
    colorTitulo: COLORS.error,
  },
};

const ResultadoScreen: React.FC = () => {
  const router = useRouter();
  const searchParams = useLocalSearchParams();
  const [tipo, setTipo] = useState<TipoResultado>("success");
  const [autoReturnTimer, setAutoReturnTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [mensajePersonalizado, setMensajePersonalizado] = useState<string>("" );
  const tipoParam = (searchParams.tipo as TipoResultado) || "success";
  const mensajeParam = (searchParams.mensaje as string) || "";
  const config = CONFIG_RESULTADO[tipoParam] || CONFIG_RESULTADO.error;

  useEffect(() => {
    setTipo(tipoParam);
    setMensajePersonalizado(mensajeParam);

    // Auto-return al escáner después de EXPO_PUBLIC_AUTO_RETURN_SECONDS
    const timer = setTimeout(() => {
      router.push("/scanner");
    }, 2000);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [tipoParam, router, mensajeParam]);

  useEffect(() => {
    return () => {
      if (autoReturnTimer) clearTimeout(autoReturnTimer);
    };
  }, [autoReturnTimer]);

  const volverAlEscáner = () => {
    if (autoReturnTimer) clearTimeout(autoReturnTimer);
    router.push("/scanner");
  };

  const reintentar = () => {
    if (autoReturnTimer) clearTimeout(autoReturnTimer);
    router.push("/scanner");
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tarjeta}>
        <Text style={styles.icono}>{config.icono}</Text>
        <Text style={[styles.titulo, { color: config.colorTitulo }]}>
          {config.titulo}
        </Text>
        <Text style={styles.subtitulo}>
          {tipoParam === "success"
            ? "El registro se ha procesado correctamente."
            : tipoParam === "rejected"
              ? mensajePersonalizado || "Verifica el código e inténtalo nuevamente."
              : "No fue posible conectar con el servidor. Intenta nuevamente."}
        </Text>

        <View style={styles.grupoDato}>
          <Text style={styles.label}>Resultado</Text>
          <Text style={[styles.valor, { color: config.colorTitulo }]}>
            {tipoParam === "success" ? "Éxitoso" : "Rechazado"}
          </Text>
        </View>

        <Text style={{ padding: 12, textAlign: "center", fontSize: THEME.tipografia.caption, color: "#666666" }}>
          {mensajePersonalizado}
        </Text>

        <TouchableWithoutFeedback onPress={volverAlEscáner}>
          <View style={styles.btnVolver}>
            <Text style={styles.textoBtnVolver}>Regresar al escáner</Text>
          </View>
        </TouchableWithoutFeedback>

        {tipoParam === "error" && (
          <TouchableWithoutFeedback onPress={reintentar}>
            <View style={styles.btnReintentar}>
              <Text style={styles.textoBtnReintentar}>Reintentar</Text>
            </View>
          </TouchableWithoutFeedback>
        )}
      </View>
    </SafeAreaView>
  );
};


export default ResultadoScreen;
