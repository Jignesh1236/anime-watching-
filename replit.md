# AniWatch - Anime Streaming Website

## Project Overview
A full-stack anime streaming website that scrapes and displays anime data from **aniwatchtv.to** using the `aniwatch` scraper library.

## Architecture

### Frontend (React + Vite)
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State/Data**: TanStack Query v5
- **Styling**: Tailwind CSS + shadcn/ui components
- **Theme**: Dark anime theme with purple/violet primary accents

### Backend (Express)
- **Server**: Express.js on port 5000
- **Data Source**: `aniwatch` scraper library pointing to `aniwatchtv.to`
- **API Routes**:
  - `GET /api/home` - Home page data (spotlight, trending, latest episodes, etc.)
  - `GET /api/search?q=<query>&page=<n>` - Search anime
  - `GET /api/suggestions?q=<query>` - Search suggestions (autocomplete)
  - `GET /api/anime/:animeId` - Anime detail info
  - `GET /api/anime/:animeId/episodes` - Episode list
  - `GET /api/category/:category` - Category pages

### Scraper Library (aniwatch)
- Located at `./aniwatch/src/`
- Scrapes data from `aniwatchtv.to` (configurable via `ANIWATCH_DOMAIN` env var)
- Uses `axios` + `cheerio` for HTTP requests and HTML parsing

## Pages
- **Home** (`/`) - Spotlight slider, trending, latest episodes, top 10, genres
- **Anime Detail** (`/anime/:id`) - Full info, episodes grid, seasons, recommendations
- **Search** (`/search?q=...`) - Paginated search results
- **Category** (`/category/:name`) - Category browser with pagination

## Key Components
- `SpotlightSlider` - Auto-rotating hero banner
- `AnimeCard` - Standard anime card with hover effects
- `AnimeSection` - Horizontal scrollable row of anime cards
- `Top10Section` - Tabbed top-10 list (today/week/month)
- `Navbar` - Sticky header with search + autocomplete

## Installed Dependencies (beyond base)
- `axios`, `cheerio`, `crypto-js`, `pino`, `pino-pretty` - Required by the aniwatch scraper library

## Data Source
All data is live-scraped from `https://aniwatchtv.to` with no local database needed.
