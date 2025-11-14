# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Weather Oracle dApp built on Sui blockchain. The system integrates OpenWeatherMap API to fetch real-time weather data and stores it on-chain via a Move smart contract. Users can view weather data, and admins can update it from the API. The project consists of:
- **Smart Contract** (this directory): Sui Move contracts for the oracle
- **Frontend** (../frontend): React + TypeScript dApp using @mysten/dapp-kit

### Data Flow
1. Admin fetches weather data from OpenWeatherMap API (Ho Chi Minh City, geo_id: 1028581)
2. Admin signs transaction to call `add_city()` (if new) or `update()` (if exists)
3. Users query weather data via `get_city_by_oracle()` (read-only, no signature required)
4. Users can mint NFTs capturing current weather snapshots

## Build Commands

### Smart Contract (this directory)
- **Build**: `sui move build`
- **Run tests**: `sui move test`
- **Run specific test**: `sui move test --filter <test_name>`
- **Publish to network**: `sui client publish --gas-budget <amount>`

### Frontend (../frontend)
- **Install dependencies**: `pnpm install`
- **Start dev server**: `pnpm dev`
- **Build for production**: `pnpm build`

## Architecture

### Core Module: `weather_oracle`

Located in `sources/contracts.move`, this module implements:

1. **Capability-Based Access Control**
   - `AdminCap`: Grants admin privileges for oracle management (adding/removing/updating cities)
   - Only holders of `AdminCap` can modify oracle data

2. **Main Objects**
   - `WeatherOracle`: Shared object containing oracle metadata and city data as dynamic object fields
   - `CityWeatherOracle`: Stores weather data for a specific city (stored as dynamic fields indexed by `geo_id`)
   - `WeatherNFT`: NFT representation of weather data snapshot that can be transferred/owned

3. **Data Model**
   - Cities are stored as dynamic object fields on the `WeatherOracle` using `geo_id` as the key
   - Weather data includes: temperature, pressure, humidity, visibility, wind metrics, clouds, and timestamp
   - Geographical coordinates use separate fields for latitude/longitude values and sign indicators

4. **Key Functions**
   - `add_city()`: Adds a new city to the oracle (requires `AdminCap`)
   - `update()`: Updates weather data for a city (requires `AdminCap`)
   - `remove()`: Removes a city from the oracle (requires `AdminCap`)
   - `mint_weather_nft()`: Creates an NFT with current weather data snapshot (public access)
   - Multiple getter functions for querying specific weather attributes by `geo_id`

### Known Issues

1. **Type Mismatch in `update()` function** (line 157):
   - Function borrows `CityWeatherOracle` as `u32` but should use `u64` to match the `geo_id` type
   - Should be: `dof::borrow_mut<u64, CityWeatherOracle>(...)`

2. **Data Copy Error in `mint_weather_nft()` function** (line 188):
   - Copies `temp` to `pressure` field instead of `minted_city.pressure`

### Initialization

The `init()` function automatically:
- Creates and transfers `AdminCap` to the deployer
- Creates and shares the `WeatherOracle` object
- Sets initial oracle metadata

## OpenWeatherMap API Integration

The frontend integrates with OpenWeatherMap's current weather API:
- **API Endpoint**: `https://api.openweathermap.org/data/2.5/weather?q={city name}&appid={API key}`
- **Default City**: Ho Chi Minh City (geo_id: 1028581)
- **API Key**: Stored in frontend `.env` file

### Mapping API Response to Contract

The API response maps to `CityWeatherOracle` fields as follows:
- `id` → `geo_id` (1028581 for Ho Chi Minh City)
- `name` → `name`
- `sys.country` → `country`
- `coord.lat` → `latitude` (absolute value) + `is_positive_latitude` (sign)
- `coord.lon` → `longtitude` (absolute value) + `is_positive_longtitude` (sign)
- `weather[0].id` → `weather_id`
- `main.temp` → `temp`
- `main.pressure` → `pressure`
- `main.humidity` → `humidity`
- `visibility` → `visibility`
- `wind.speed` → `wind_speed`
- `wind.deg` → `wind_deg`
- `wind.gust` → `wind_gust` (Option<u64>)
- `clouds.all` → `clouds`
- `dt` → `dt` (timestamp)

## User Roles and Pages

### Admin Page
- Requires `AdminCap` ownership
- "Fetch" button triggers:
  1. API call to OpenWeatherMap
  2. Check if city exists (via `get_city_by_oracle`)
  3. If exists: call `update()` with new data
  4. If not exists: call `add_city()` then `update()`
- All admin operations require transaction signatures

### User Page
- Public access (no wallet signature required)
- Uses `get_city_by_oracle()` to fetch and display weather data
- Can mint Weather NFTs (requires signature only for minting)

## Project Structure

- `sources/contracts.move`: Main smart contract implementation
- `tests/contracts_tests.move`: Test file (currently commented out/empty)
- `Move.toml`: Package manifest
- `build/`: Compiled artifacts (gitignored)
- `../frontend/`: React dApp (TypeScript, Vite, Radix UI, @mysten/dapp-kit)

## Development Notes

- Using Sui Move edition 2024.beta
- Contract address namespace: `0x0::weather_oracle`
- Dependencies are managed automatically by Sui framework
- The oracle uses dynamic object fields for efficient city data storage and retrieval
- Frontend uses pnpm for package management
- Codacy integration configured for code quality checks (see ../.github/instructions/codacy.instructions.md)
