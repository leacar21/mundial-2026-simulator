# ⚽ Simulador Mundial 2026

Un simulador interactivo y estadístico del próximo Mundial de Fútbol 2026, diseñado para gestionar el nuevo formato de **48 selecciones** en Estados Unidos, Canadá y México.

## 🚀 Características

- **Formato 2026:** Configurado con 48 selecciones divididas en 12 grupos de 4.
- **Simulación Completa:** Desde la fase de grupos hasta la Gran Final, pasando por la nueva ronda de dieciseisavos de final.
- **Ajuste de Ratings:** Personaliza el nivel de cada selección para ver cómo influye en sus probabilidades de éxito.
- **Simulación Masiva (Monte Carlo):** Ejecuta el torneo miles de veces para obtener probabilidades estadísticas de quién será el campeón.
- **Visualización de Brackets:** Cuadro eliminatorio interactivo para seguir el camino a la gloria.

## 🛠️ Tecnologías

Este proyecto utiliza un stack moderno para garantizar rendimiento y una experiencia de usuario fluida:

- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) (o CSS Vanilla según configuración)
- [Lucide React](https://lucide.dev/) para iconografía

## 📦 Instalación y Uso

1. **Clonar el repositorio:**
   ```bash
   git clone git@github.com:leacar21/mundial-2026-simulator.git
   cd mundial-2026-simulator
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar en modo desarrollo:**
   ```bash
   npm run dev
   ```

4. **Construir para producción:**
   ```bash
   npm run build
   ```

## 📊 Motor de Simulación

El motor de simulación utiliza algoritmos basados en la diferencia de *rating* entre equipos para calcular la probabilidad de goles, incorporando factores de aleatoriedad controlada para reflejar la naturaleza impredecible del fútbol.

---
Desarrollado por [leacar21](https://github.com/leacar21)
