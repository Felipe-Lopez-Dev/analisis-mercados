# Analizador de Mercado Financiero

Analizador de Mercado Financiero es una aplicación de escritorio multiplataforma desarrollada con Electron, React y TypeScript, diseñada para visualizar, analizar y simular estrategias sobre datos de activos financieros (acciones, índices, divisas y criptomonedas) en tiempo real y de manera histórica.

## Características principales

- **Visualización interactiva** de series temporales de precios de activos financieros.
- **Indicadores técnicos**: SMA, EMA, RSI, MACD y más.
- **Backtesting** de estrategias simples (ej. cruce de medias móviles).
- **Predicción de tendencias** mediante regresión lineal y clasificación de tendencia.
- **Soporte para múltiples activos**: acciones, índices, ETFs, divisas y criptomonedas.
- **Integración con Alpha Vantage** para obtención de datos de mercado.
- **Caché local** para eficiencia y reducción de llamadas a la API.
- **Interfaz moderna y responsiva** basada en React y ECharts.

## Estructura del proyecto

```
├── electron/           # Código principal de Electron (main, preload, marketData)
│   ├── providers/      # Integraciones con proveedores de datos (Alpha Vantage)
├── src/                # Frontend React (componentes, lógica de negocio, estilos)
│   ├── components/     # Componentes visuales (LineChart)
│   ├── lib/            # Lógica de indicadores, backtesting, predicción, utilidades
│   ├── shared/         # Recursos y definiciones compartidas
│   ├── types/          # Tipos globales TypeScript
├── shared/             # Definiciones de activos financieros
├── dist-electron/      # Archivos generados para distribución
├── index.html          # Entrada principal web
├── package.json        # Dependencias y scripts
├── tsconfig.json       # Configuración TypeScript
├── vite.config.ts      # Configuración Vite
```


## Instalación y ejecución

> **Nota importante:**
> Las carpetas `node_modules` y `electron` generada por dependencias no se suben a GitHub por buenas prácticas y tamaño. Debes instalarlas localmente tras clonar el repositorio.

1. **Clona el repositorio**

   ```sh
   git clone <url-del-repo>
   cd analizador-datos-financieros
   ```

2. **Instala las dependencias necesarias**

   Ejecuta el siguiente comando para instalar todas las dependencias listadas en `package.json` (esto creará la carpeta `node_modules`):

   ```sh
   npm install
   ```

   Si no tienes la carpeta `electron/` (código fuente de Electron), asegúrate de obtenerla del repositorio original o reconstruir la estructura siguiendo la documentación del proyecto.

   Si solo tienes los archivos fuente y no la carpeta `dist-electron/`, deberás compilar el proyecto para generarla:

   ```sh
   npm run build
   ```

3. **Configura la clave de Alpha Vantage**

   - Crea un archivo `.env` en la raíz y agrega:
     ```env
     VITE_ALPHA_VANTAGE_API_KEY=tu_clave_aqui
     ALPHA_VANTAGE_API_KEY=tu_clave_aqui
     ```

4. **Modo desarrollo**

   ```sh
   npm run dev
   ```
   Esto inicia Vite, compila Electron y lanza la app en modo desarrollo.

5. **Build para producción**

   ```sh
   npm run build
   ```

## Tecnologías principales

- **Electron**: Plataforma de escritorio multiplataforma.
- **React**: Interfaz de usuario moderna y declarativa.
- **TypeScript**: Tipado estático robusto.
- **Vite**: Bundler y servidor de desarrollo rápido.
- **ECharts**: Gráficas financieras avanzadas.
- **Alpha Vantage**: Proveedor de datos de mercado.

## Scripts útiles

- `npm run dev` — Desarrollo interactivo (hot reload)
- `npm run build` — Compilación para producción
- `npm run preview` — Previsualización del build

## Notas y recomendaciones

- El uso de la API de Alpha Vantage está sujeto a límites de uso gratuitos.
- Para análisis offline, puedes extender la lógica de `marketApi` para cargar datos locales.
- El sistema de backtesting es básico y sirve como ejemplo educativo.

## Licencia

MIT
