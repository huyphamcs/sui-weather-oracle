# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Weather Oracle is a Sui blockchain dApp that integrates OpenWeatherMap API to fetch and store real-time weather data on-chain. The system provides:
- Admin interface for updating weather data from OpenWeatherMap API
- User interface for viewing weather data stored on-chain
- NFT minting functionality for weather snapshots

**Technology Stack:**
- Smart Contract: Sui Move (edition 2024.beta)
- Frontend: React + TypeScript + Vite + Radix UI
- Blockchain SDK: @mysten/dapp-kit
- Package Manager: pnpm

## Build Commands

### Smart Contract (from `contracts/` directory)
- **Build**: `sui move build`
- **Run all tests**: `sui move test`
- **Run specific test**: `sui move test --filter test_add_city` (example: replace with actual test name)
- **Publish**: `sui client publish --gas-budget 100000000`

### Frontend (from `frontend/` directory)
- **Install dependencies**: `pnpm install`
- **Start dev server**: `pnpm dev` (runs on http://localhost:5173 by default)
- **Build**: `pnpm build` (compiles TypeScript and builds for production)
- **Lint**: `pnpm lint`
- **Preview production build**: `pnpm preview`

## Environment Configuration

### Frontend Environment Variables
Create a `.env` file in the `frontend/` directory with:
```
VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key_here
VITE_PACKAGE_ID=deployed_contract_package_id
VITE_WEATHER_ORACLE_ID=deployed_weather_oracle_shared_object_id
```

### Contract Configuration
- Package address is set to `0x0` in [Move.toml](contracts/Move.toml) for development
- After deployment, update frontend environment variables with actual deployed addresses
- Oracle is initialized with name "Anderson Oracle" in the `init()` function

## Architecture

### Smart Contract Design (contracts/sources/contracts.move)

**Access Control:**
- `AdminCap` capability object grants admin privileges
- Only `AdminCap` holder can add/update/remove cities
- Minting NFTs and reading data are public operations

**Core Data Structures:**

1. `WeatherOracle` (shared object)
   - Central registry containing oracle metadata
   - Stores cities as dynamic object fields indexed by `geo_id` (u64)

2. `CityWeatherOracle` (stored as dynamic field)
   - Weather data for a specific city
   - Fields: geo_id, name, country, coordinates (with sign booleans), weather_id, temp, pressure, humidity, visibility, wind metrics, clouds, timestamp

3. `WeatherNFT` (transferable object)
   - Snapshot of weather data at minting time
   - Same structure as CityWeatherOracle but with key+store abilities

**Key Functions:**
- `add_city()`: Initialize new city (requires AdminCap)
- `update()`: Update weather metrics for existing city (requires AdminCap)
- `remove()`: Delete city from oracle (requires AdminCap)
- `get_city_by_oracle()`: Query city weather data (public)
- `mint_weather_nft()`: Create NFT snapshot (public, requires signature)
- Multiple getter functions for individual weather attributes

### OpenWeatherMap API Integration

**API Details:**
- Endpoint: `https://api.openweathermap.org/data/2.5/weather?q={city name}&appid={API key}`
- Default City: Ho Chi Minh City
- **geo_id source**: Taken from the API response `id` field (e.g., 1566083 for Ho Chi Minh City)
- API Key: Stored in frontend `.env` file

**API to Contract Mapping:**
```
API Response Field          → Contract Field
─────────────────────────────────────────────
id                          → geo_id
name                        → name
sys.country                 → country
coord.lat (abs value)       → latitude
coord.lat (sign)            → is_positive_latitude
coord.lon (abs value)       → longtitude
coord.lon (sign)            → is_positive_longtitude
weather[0].id               → weather_id
main.temp                   → temp
main.pressure               → pressure
main.humidity               → humidity
visibility                  → visibility
wind.speed                  → wind_speed
wind.deg                    → wind_deg
wind.gust                   → wind_gust (Option<u64>)
clouds.all                  → clouds
dt                          → dt
```

### Frontend Architecture

**User Roles:**

1. **Admin Page**
   - Verify AdminCap ownership (check package admin cap owner == current address)
   - "Fetch" button workflow:
     1. Call OpenWeatherMap API
     2. Check if city exists using `get_city_by_oracle()`
     3. If city doesn't exist: call `add_city()` first
     4. Call `update()` with API response data
   - All operations require transaction signatures

2. **User Page**
   - Read-only weather display
   - Query data via `get_city_by_oracle(geo_id)` where geo_id is obtained from the API response `id` field
   - NFT minting available (signature required)

**Tech Stack:**
- React 18.3 with TypeScript
- Vite for build tooling
- Radix UI for component library
- @mysten/dapp-kit for wallet integration and blockchain queries
- ESLint for code quality

## Known Issues

1. **Bug in contracts.move:189** - `mint_weather_nft()` function
   - Line copies `minted_city.temp` to `pressure` field instead of `minted_city.pressure`
   - Should be: `pressure: minted_city.pressure,`

## Code Quality

- Codacy integration configured
- **CRITICAL**: After editing files, run Codacy CLI analysis for code quality checks (see [.github/instructions/codacy.instructions.md](.github/instructions/codacy.instructions.md))
- **CRITICAL**: Security checks required after dependency installations using Trivy tool
- Codacy workflow is automated and enforced by MCP server integration

## Project Structure

```
weather-oracle/
├── contracts/              # Sui Move smart contracts
│   ├── sources/
│   │   └── contracts.move  # Main oracle implementation
│   ├── tests/
│   │   └── contracts_tests.move
│   ├── Move.toml
│   └── build/              # Compiled artifacts
├── frontend/               # React dApp
│   ├── src/
│   │   ├── App.tsx
│   │   ├── WalletStatus.tsx
│   │   ├── OwnedObjects.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.mts
└── prompt.md              # Implementation requirements
```

## Development Workflow

1. **Smart Contract Development:**
   - Make changes in [contracts/sources/contracts.move](contracts/sources/contracts.move)
   - Run `sui move build` from `contracts/` directory to compile
   - Run `sui move test` to verify tests pass
   - Deploy using `sui client publish --gas-budget 100000000`
   - Note the deployed Package ID and WeatherOracle shared object ID for frontend configuration

2. **Frontend Development:**
   - Update React components in `frontend/src/`
   - Ensure `.env` file is configured with API keys and contract addresses
   - Run `pnpm dev` from `frontend/` directory for hot reload development
   - Build with `pnpm build` before deployment
   - Run `pnpm lint` to check code quality

3. **Integration:**
   - Admin must first obtain AdminCap from contract deployment (transferred to deployer in `init()`)
   - Configure OpenWeatherMap API key in frontend `.env` file
   - Update frontend `.env` with deployed contract Package ID and WeatherOracle object ID
   - Admin verification: Frontend checks if current wallet address owns an object of type `${PACKAGE_ID}::weather_oracle::AdminCap`
   - Deploy frontend and contract to compatible Sui networks (testnet/mainnet)
