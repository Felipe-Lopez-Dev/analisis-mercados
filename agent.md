# agent.md — Especificación del agente de análisis financiero

## Propósito del agente

Este agente está diseñado para operar como backend y orquestador de la aplicación "Analizador de Mercado Financiero". Su función principal es:
- Gestionar la comunicación entre la interfaz React y los servicios de datos financieros (Alpha Vantage).
- Proveer una API local segura para la obtención y procesamiento de series de precios.
- Exponer utilidades de análisis, indicadores y backtesting a través de un entorno controlado (Electron preload).

## Funcionalidades principales

- **Recepción de solicitudes de series de precios** desde el frontend vía IPC (canal `market:getSeries`).
- **Obtención y cacheo de datos** desde Alpha Vantage, con manejo de errores y control de límites de API.
- **Exposición de métodos seguros** a través de `contextBridge` en el preload de Electron.
- **Soporte para múltiples tipos de activos** (acciones, índices, divisas, criptomonedas).
- **Procesamiento de datos**: cálculo de indicadores, simulaciones de estrategias y predicción de tendencias.

## Integraciones y dependencias

- **Alpha Vantage**: proveedor principal de datos de mercado.
- **Electron**: entorno de ejecución y sandboxing.
- **React**: interfaz de usuario.
- **ECharts**: visualización avanzada de datos.

## Seguridad y buenas prácticas

- El agente nunca expone directamente la clave de API al frontend.
- Toda la comunicación de datos sensibles se realiza vía IPC seguro.
- El preload de Electron expone solo los métodos estrictamente necesarios.

## Estructura relevante

- `electron/main.ts`: Inicialización de la app, manejo de ventanas y canal IPC.
- `electron/preload.ts`: Exposición de API segura al frontend.
- `electron/marketData.ts`: Lógica de obtención y cacheo de series de precios.
- `electron/providers/alphaVantage.ts`: Integración con Alpha Vantage.
- `src/lib/`: Indicadores, backtesting y utilidades de análisis.

## Ejemplo de flujo de datos

1. El usuario selecciona un activo y timeframe en la UI.
2. El frontend llama a `window.marketApi.getSeries(assetId, timeframe)`.
3. El preload reenvía la solicitud vía IPC a Electron main.
4. El main consulta (y cachea) los datos desde Alpha Vantage.
5. Los datos procesados se devuelven al frontend para visualización y análisis.

## Extensibilidad

- Se pueden agregar nuevos proveedores de datos en `electron/providers/`.
- Los indicadores y estrategias pueden ampliarse en `src/lib/`.
- El sistema de activos es fácilmente ampliable en `shared/assets.ts`.

---

Este archivo documenta el rol, alcance y buenas prácticas del agente de backend para el Analizador de Mercado Financiero. Para detalles de uso y despliegue, consulte el README.md principal.
