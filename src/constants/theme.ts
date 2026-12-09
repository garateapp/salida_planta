/**
 * Tema y typografía de la aplicación Salida de Planta
 * Gárate Hermanos
 */

import { COLORS } from "./colors";

export const THEME = {
  // Colores semánticos
  colores: COLORS,

  // Tipografía - Using Outfit and Signika as specified
  // Estas fuentes se cargan en el asset y se registran en el proyecto
  fuentes: {
    principal: "Outfit",
    secundario: "Signika",
  },

  // Tamaños de texto
  tipografia: {
    h1: 32,
    h2: 24,
    h3: 20,
    body: 16,
    caption: 12,
    botón: 16,
  },

  // Rádius y sombras
  borderRadius: {
    pequeño: 4,
    medio: 8,
    grande: 12,
    circular: 9999,
  },

  // Sombras
  sombras: {
    pequeña: "0 1px 2px rgba(0, 0, 0, 0.05)",
    media: "0 2px 4px rgba(0, 0, 0, 0.1)",
    grande: "0 4px 8px rgba(0, 0, 0, 0.15)",
  },
};