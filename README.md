# Ritmo — Seguimiento de entrenamientos

Aplicación de Desarrollo Frontend II (PFY2202) desarrollada con React, JavaScript, HTML, CSS y Vite. MSW simula el catálogo REST y los detalles de cada rutina mediante GraphQL.

El calendario permite programar sesiones y consultar el historial local. La guía registra actividad y descansos por día. Una sesión que termina antes de la última etapa queda como parcial. Las calorías se estiman según el tiempo activo. Los registros manuales no suman tiempo ni calorías.

## Ejecución

Se requiere Node.js 20.19 o posterior de la rama 20, o bien 22.12 o superior, y npm.

```bash
npm ci
npm run dev
```

Abre [Ritmo](http://127.0.0.1:5173/) en un navegador con Web Locks para sincronizar pestañas.

## Validación

| Comando | Función |
|---|---|
| `npm test` | Pruebas con Jest y React Testing Library |
| `npm run test:coverage` | Informe de cobertura |
| `npm run lint` | Análisis estático con ESLint |
| `npm run build` | Compilación de producción |
| `npm run test:e2e` | Pruebas con Cypress en otra terminal, con el servidor activo |

[Referencias](REFERENCIAS.md) · [Créditos y licencias](licencias/RECURSOS.md)
