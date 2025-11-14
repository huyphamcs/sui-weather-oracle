# Weather Oracle Frontend Implementation

This document describes the implementation of the Weather Oracle frontend based on the requirements in [prompt.md](../prompt.md).

## Overview

The frontend is a React + TypeScript dApp that integrates with the Sui blockchain smart contract and OpenWeatherMap API to display and manage weather data.

## Features Implemented

### 1. User Page
- Displays weather data stored on-chain for Ho Chi Minh City
- Fetches geo_id dynamically from OpenWeatherMap API
- Reads weather data from blockchain using `get_city_by_oracle()` function
- Displays comprehensive weather information including:
  - Temperature, pressure, humidity
  - Wind speed, direction, and gusts
  - Visibility and cloud coverage
  - Geographic coordinates
  - Last update timestamp
- NFT minting functionality (requires wallet signature)

### 2. Admin Page
- Restricted access - only shows to users with AdminCap
- Verifies admin status by checking for `${PACKAGE_ID}::weather_oracle::AdminCap` object ownership
- "Fetch Weather Data" button to retrieve data from OpenWeatherMap API
- Preview of fetched weather data before updating on-chain
- "Update On-Chain" button workflow:
  1. Attempts to add city if it doesn't exist (calls `add_city()`)
  2. Updates weather data on-chain (calls `update()`)
  3. All operations require transaction signatures

### 3. Wallet Integration
- Connect wallet functionality using @mysten/dapp-kit
- Displays connection status
- Tab-based navigation between User View and Admin Panel

## File Structure

```
frontend/
├── src/
│   ├── AdminPage.tsx       # Admin interface for updating weather data
│   ├── UserPage.tsx        # Public interface for viewing weather data
│   ├── App.tsx             # Main app with tabs and wallet connection
│   ├── WalletStatus.tsx    # Original wallet status component (kept)
│   ├── OwnedObjects.tsx    # Original owned objects component (kept)
│   ├── main.tsx            # App entry point
│   └── networkConfig.ts    # Sui network configuration
├── .env.example            # Environment variables template
└── IMPLEMENTATION.md       # This file
```

## Environment Variables

Create a `.env` file in the `frontend/` directory with the following variables:

```env
VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key_here
VITE_PACKAGE_ID=deployed_contract_package_id
VITE_WEATHER_ORACLE_ID=deployed_weather_oracle_shared_object_id
```

## Key Implementation Details

### API to Contract Data Mapping

The implementation correctly maps OpenWeatherMap API responses to smart contract fields:

- Temperature, wind speed: Scaled by 100 (stored as integers)
- Coordinates: Stored with absolute values and sign booleans
- Wind gust: Handled as Option<u64>
- All numeric values properly converted to u64 for Move contract

### Admin Access Control

Admin verification is done by:
1. Fetching all owned objects for the connected wallet
2. Filtering for objects with type `${PACKAGE_ID}::weather_oracle::AdminCap`
3. Using the AdminCap object ID in transaction calls

### Dynamic Field Queries

Weather data is stored as dynamic object fields in the WeatherOracle, indexed by geo_id:
- Uses `suiClient.getDynamicFieldObject()` to query city data
- Properly handles the nested fields structure
- Converts string/numeric fields to appropriate TypeScript types

### Transaction Building

Uses `@mysten/sui/transactions` Transaction builder:
- Properly constructs move call arguments with correct types
- Handles Option types for wind_gust
- Uses AdminCap reference in admin functions

## Running the Frontend

1. Install dependencies:
   ```bash
   cd frontend
   pnpm install
   ```

2. Create `.env` file with required variables

3. Start development server:
   ```bash
   pnpm dev
   ```

4. Build for production:
   ```bash
   pnpm build
   ```

## Notes

- The geo_id is dynamically fetched from the OpenWeatherMap API response (field: `id`)
- Default fallback geo_id is 1566083 if API fetch fails
- The implementation handles the case where a city might already exist when trying to add it
- All blockchain operations require wallet signatures (admin updates and NFT minting)
- The original WalletStatus and OwnedObjects components are preserved but not displayed by default

## Future Improvements

- Add error handling for failed transactions
- Implement retry logic for API calls
- Add loading states for blockchain operations
- Display transaction status/confirmation
- Support for multiple cities
- Enhanced UI/UX with weather icons and better formatting
