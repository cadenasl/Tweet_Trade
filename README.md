# TweetTrade

> A social investment intelligence prototype that transforms simulated investor tweets into structured financial signals and evaluates them against real historical stock prices.

**Built as a three-hour proof of concept**, emphasizing a decoupled TypeScript backend, clean architecture, and an extensible market-data pipeline.

## Status

| Component | Status |
|-----------|--------|
| Backend foundation & HTTP API | ✅ Working |
| Investor/tweet endpoints | ✅ Working |
| Rule-based signal analyzer | 🔄 Drafted, pending verification |
| Alpha Vantage integration | 📋 Planned |
| Nuxt dashboard | 📋 Planned |

## ✨ Features

| Feature | Status |
|---------|--------|
| Standalone Express REST API | ✅ Working |
| Fictional investors & simulated tweets | ✅ Working |
| Investor-specific tweet filtering | ✅ Working |
| Stock cashtag extraction & ticker deduplication | 🔄 Drafted |
| Rule-based sentiment & trading intent classification | 🔄 Drafted |
| Financial signals endpoint & analyzer tests | 🔄 Pending verification |
| Alpha Vantage historical prices & caching | 📋 Planned |
| Historical signal performance & investor comparison | 📋 Planned |
| Interactive Nuxt dashboard & stock charts | 📋 Planned |


## 🛠️ Technology Stack

| Layer | Technologies |
|-------|--------------|
| **Backend** | Node.js, Express, TypeScript (strict mode, ES modules) |
| **Configuration** | dotenv, Zod schema validation |
| **Testing** | Vitest |
| **Development** | tsx, npm |
| **Data** | Typed in-memory TypeScript fixtures |
| **Frontend** (planned) | Nuxt 4, Vue 3, TypeScript, Tailwind CSS, Chart.js |
| **Market Data** (planned) | Alpha Vantage REST API |
## 🏗️ Architecture

The backend is a **standalone Express application**, not a Nuxt API. The planned frontend communicates via HTTP REST, enabling independent development and deployment of both applications.

```mermaid
flowchart TD
    UI[Nuxt Frontend - planned] -->|REST / JSON| API[Express API]
    API --> TS[Tweet Service]
    TS --> D[Investor & Tweet Fixtures]
    API --> A[Rule-based Signal Analyzer]
    TS --> A
    A -.-> M[Market Data Service - planned]
    M -.-> AV[Alpha Vantage API]
    A -.-> P[Performance Engine - planned]
    M -.-> P
```

**Design Principles:**
- Business logic is **decoupled from HTTP routing** for testability and reusability
- Tweet service **abstracts the data source** — fixtures can be swapped for external APIs or databases
- Each service has well-defined responsibilities and type safety through TypeScript
## 🚀 Getting Started

### Prerequisites

- **Node.js** 24 LTS (recommended)
- **npm**
- **Alpha Vantage API key** (required for future market-data integration)

### Installation

```bash
# From the repository root
cd backend
npm install

# Copy and configure environment variables
cp .env.example .env
```

**On Windows:** Copy `.env.example` to `.env` using your editor or terminal.

### Configure `.env`

```env
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
ALPHA_VANTAGE_API_KEY=your_api_key_here
```

> ⚠️ **Never commit** your actual API key or `.env` file. The Zod configuration currently requires a nonempty key at startup for type safety.

### Start the Development Server

```bash
npm run dev
```

Verify at: **http://localhost:4000/api/health**
## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with automatic restarts |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled server |
| `npm test` | Run Vitest unit tests |


## 📡 REST API

**Base URL:** `http://localhost:4000`

| Method | Endpoint | Description | Status |
|--------|----------|-------------|--------|
| GET | `/api/health` | Service health check | ✅ |
| GET | `/api/investors` | List fictional investors | ✅ |
| GET | `/api/tweets` | List simulated tweets | ✅ |
| GET | `/api/tweets?investorId=investor-001` | Filter tweets by investor | ✅ |
| GET | `/api/signals` | Analyze tweets & return signals | 🔄 |
| GET | `/api/signals?investorId=investor-002` | Filter analysis by investor | 🔄 |
| GET | `/api/stocks/:symbol` | Historical stock prices | 📋 |
| GET | `/api/analysis` | Enriched signals & performance | 📋 |

### Quick Test

```bash
# Health check
curl http://localhost:4000/api/health

# List investors
curl http://localhost:4000/api/investors

# Filter tweets by investor
curl 'http://localhost:4000/api/tweets?investorId=investor-001'

# Analyze signals
curl http://localhost:4000/api/signals
```
### Signal Response Example

Expected output from the signals endpoint using initial fixtures:

```json
{
  "tweetsAnalyzed": 10,
  "signalCount": 11,
  "uniqueTickers": ["NVDA", "MSFT", "AAPL", "TSLA", "AMZN"],
  "data": [
    {
      "tweetId": "tweet-001",
      "investorId": "investor-001",
      "ticker": "NVDA",
      "sentiment": "bullish",
      "intent": "unknown",
      "createdAt": "2026-11-02T14:30:00Z"
    }
  ]
}
```
## 👥 Simulated Investors & Dataset

| Investor | Handle | Strategy |
|----------|--------|----------|
| Alex Morgan | @alexgrowth | Growth & technology investing |
| Sarah Chen | @sarahvalue | Fundamentals & long-term value |

**Dataset Details:**
- 5 tweets per investor (10 total)
- 5 unique stocks: NVDA, MSFT, AAPL, TSLA, AMZN
- Features: opposing opinions, multiple tickers, explicit buys/sells, market commentary
- All tweets are fictional for prototyping purposes
## 🔍 Tweet Analysis Engine

The analyzer extracts uppercase stock cashtags using regex, splits tweets into clauses, and independently classifies sentiment and trading intent using keyword rules.

| Example | Ticker | Sentiment | Intent |
|---------|--------|-----------|--------|
| Bullish on $NVDA | NVDA | bullish | unknown |
| Buying more $MSFT | MSFT | bullish | buy |
| Selling $TSLA | TSLA | bearish | sell |
| Holding $AAPL | AAPL | unknown | hold |
| Not buying $NVDA | NVDA | unknown | unknown |

**Key Features:**
- **Multi-ticker handling:** Tweets like *"Bullish on $AAPL but bearish on $TSLA"* produce two separate signals
- **Comment filtering:** General commentary without cashtags produces no signals
- **Deduplication:** Unique tickers are deduplicated across signals (11 signals → 5 unique tickers reduces API requests)
## 📊 Market Data & Performance (Planned)

### Integration Strategy

The next milestone integrates Alpha Vantage's `TIME_SERIES_DAILY` endpoint:
- Normalize daily OHLCV prices into internal `StockHistory` models
- Implement response caching to handle quota limits
- Server-side credential management

### Performance Calculations

The performance engine evaluates directional opinions using:
- **Entry:** Next trading day's opening price
- **Exit:** Close of the 1st, 5th, or 10th trading session

```
Stock Return (%) = (exit price - entry price) / entry price × 100

Directional Score = stock return (for bullish signals)
Directional Score = -stock return (for bearish signals)
```

**Notes:**
- Unknown sentiment signals are excluded from directional evaluation
- Signals without sufficient price history remain pending
- These are analytical scores, not actual portfolio returns or proof of executed trades
## 📁 Project Structure

```
tweet-trade/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts                    # Environment validation with Zod
│   │   ├── data/
│   │   │   ├── investors.ts              # Investor fixtures
│   │   │   └── tweets.ts                 # Tweet fixtures
│   │   ├── routes/
│   │   │   ├── investor.routes.ts        # GET /api/investors
│   │   │   ├── tweet.routes.ts           # GET /api/tweets
│   │   │   └── signal.routes.ts          # GET /api/signals
│   │   ├── services/
│   │   │   ├── tweet.service.ts          # Tweet filtering & retrieval
│   │   │   └── analyzer.service.ts       # Signal analysis logic
│   │   ├── types/
│   │   │   ├── investor.ts               # Investor type definitions
│   │   │   ├── tweet.ts                  # Tweet type definitions
│   │   │   ├── signal.ts                 # Signal type definitions
│   │   │   └── stock.ts                  # Stock type definitions
│   │   ├── app.ts                        # Express app setup
│   │   └── server.ts                     # Server entry point
│   ├── tests/
│   │   └── analyzer.test.ts              # Analyzer unit tests
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/                             # Planned Nuxt application
├── .gitignore
└── README.md
```
## 🧪 Testing

The analyzer test suite covers eight cases:
- Ticker extraction
- Duplicate removal
- General commentary filtering
- Bullish & bearish sentiment classification
- Buy intent detection
- Negation handling
- Mixed sentiment across multiple tickers

```bash
# Run unit tests
npm test

# Type checking
npm run typecheck

# Build for production
npm run build
```

> ⚠️ **Note:** Local test results have not yet been confirmed in development environment.
## 🗺️ Roadmap

- [x] Initialize standalone Node.js & TypeScript backend
- [x] Create fictional investors and simulated tweets
- [x] Verify investor and tweet REST endpoints
- [ ] Verify signal analyzer, endpoint and unit tests
- [ ] Integrate Alpha Vantage and cache market data
- [ ] Implement historical performance calculations
- [ ] Build Nuxt dashboard with investor comparisons and stock charts
- [ ] Add investor/ticker filters and tweet annotations
- [ ] **Stretch goals:** Interactive tweet simulator, LLM-powered analysis, news sentiment integration, paper trading mode
## ⚠️ Limitations & Disclaimers

This is a **local educational prototype**, not a production-ready trading system:

- **Synthetic data only** — no live X/Twitter integration or brokerage connections
- **Rule-based analysis limitations:**
  - Cannot reliably detect sarcasm or implicit company names
  - Shared sentiment across clauses may not parse correctly
  - Repeated ticker mentions within a clause may cause issues
- **Trade simulation** — buy/sell language is a directional heuristic, not evidence of actual trades
- **Return calculations** (future) will initially exclude:
  - Corporate actions and dividends
  - Transaction costs and slippage
- **Not investment advice** — signals are analytical scores for prototyping purposes only
## 📚 References

- [Alpha Vantage API Documentation](https://www.alphavantage.co/documentation/)
- [Express.js](https://expressjs.com/)
- [Nuxt 4](https://nuxt.com/)
- [Vitest](https://vitest.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Zod](https://zod.dev/)
