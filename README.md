# Technical Indicators Visualizer

A modern web application for visualizing technical indicators on cryptocurrency candlestick charts. This tool fetches market data from Bybit and calculates indicators like Parabolic SAR, ADX, and ATR in real-time.

![Project Screenshot](screenshots/app.png)

## 🚀 Features

- **Real-time Data**: Fetches cryptocurrency kline (candlestick) data directly from the Bybit exchange.
- **Interactive Charts**: Built with [TradingView's Lightweight Charts](https://github.com/tradingview/lightweight-charts) for high-performance, interactive financial charting.
- **Multiple Indicators**:
  - **Parabolic SAR**: Visualize trend direction and potential reversals. Fully customizable parameters (Start, Max, Increment).
  - **ADX (Average Directional Index)**: Measure trend strength. Customizable period.
  - **ATR (Average True Range)**: Measure market volatility. Customizable period.
- **Customizable Controls**:
  - Change trading pairs (Symbols).
  - Adjust time intervals (e.g., Daily, 4H, 1H).
  - Toggle visibility of individual indicators.
  - Fine-tune indicator parameters on the fly.

## 🛠️ Tech Stack

- **Framework**: [React](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Charting**: [lightweight-charts](https://tradingview.github.io/lightweight-charts/)
- **Icons**: [lucide-react](https://lucide.dev/)
- **Styling**: CSS Modules / Vanilla CSS

## 📦 Getting Started

### Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd TI-vi
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App

Start the development server:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:5173` (or the URL shown in your terminal).

### Building for Production

To create a production-ready build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 📂 Project Structure

```
src/
├── components/      # React components
│   ├── Chart.tsx    # Main chart component using lightweight-charts
│   └── Controls.tsx # Sidebar controls for settings and toggles
├── utils/           # Utility functions
│   ├── bybit.ts     # Data fetching from Bybit API
│   ├── sar.ts       # Parabolic SAR calculation logic
│   ├── adx.ts       # ADX calculation logic
│   └── atr.ts       # ATR calculation logic
├── App.tsx          # Main application entry point
└── types.ts         # TypeScript definitions
```

## 📝 Usage

1. **Select Symbol**: Enter a cryptocurrency pair (e.g., `BTCUSDT`, `ETHUSDT`) in the symbol input.
2. **Choose Interval**: Select the time frame for the chart candles (e.g., `D` for Daily, `60` for 1 hour).
3. **Toggle Indicators**: Use the switches to show or hide SAR, ADX, or ATR.
4. **Adjust Parameters**: Expand the settings for each indicator to tweak their calculation parameters (e.g., changing the ADX period).

## 📄 License

[MIT](LICENSE)
