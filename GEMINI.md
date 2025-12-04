# GEMINI.md

## Project Overview

This project is a web-based "Technical Indicators Visualizer" for cryptocurrency trading pairs. It allows users to visualize the Parabolic SAR technical indicator on a candlestick chart. The application fetches data from the Bybit exchange and provides controls to adjust the trading symbol, time interval, and SAR calculation parameters.

The project is built with the following technologies:

*   **Frontend Framework:** React with TypeScript
*   **Build Tool:** Vite
*   **Charting Library:** `lightweight-charts`
*   **Styling:** CSS with some utility classes (inferred from `App.tsx`)
*   **Icons:** `lucide-react`

The application is structured with a main `App.tsx` component that manages state, and separate components for the chart (`Chart.tsx`) and user controls (`Controls.tsx`). Data fetching and SAR calculation logic are separated into utility files (`utils/bybit.ts` and `utils/sar.ts`).

## Building and Running

To run the project in a development environment, use the following command:

```bash
npm run dev
```

To create a production build, use:

```bash
npm run build
```

To preview the production build, use:

```bash
npm run preview
```

To run the linter, use:

```bash
npm run lint
```

## Development Conventions

*   The project uses TypeScript for static typing.
*   Code style is enforced by ESLint.
*   The project follows a component-based architecture with a clear separation of concerns.
*   State management is handled within the `App.tsx` component using React hooks (`useState`, `useEffect`, `useMemo`).
