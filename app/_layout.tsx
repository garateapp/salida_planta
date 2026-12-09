/**
 * Layout principal de la aplicación
 * Gárate Hermanos - Salida de Planta
 */

import React from "react";
import { StatusBar } from "expo-status-bar";
import { Slot } from "expo-router";

/**
 * Componente de Layout
 */
const _Layout: React.FC = () => {
  return (
    <>
      <StatusBar style="light" />
      <Slot />
    </>
  );
};

export default _Layout;
