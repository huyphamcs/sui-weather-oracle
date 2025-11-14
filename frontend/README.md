# Weather Oracle Frontend

React + TypeScript dApp interface for the Weather Oracle smart contract on Sui blockchain.

## Overview

A modern web application that enables:
- **Admins** to fetch weather data from OpenWeatherMap and publish to blockchain
- **Users** to query and view on-chain weather data for any city
- **Everyone** to mint NFT snapshots of weather conditions

Built with React, TypeScript, Vite, and the Sui dApp Kit.

## Features

### User Page
- 🔍 **City Search** - Search for any city's weather data stored on-chain
- 📊 **Comprehensive Display** - Temperature, humidity, pressure, wind, clouds, visibility
- 🌍 **Geographic Info** - Coordinates and geo_id for each city
- 🎨 **NFT Minting** - Create permanent snapshots as transferable NFTs
- ⚡ **Real-time** - Data fetched directly from blockchain
- 🎯 **Enter Key Support** - Quick search with keyboard shortcuts

### Admin Page
- 🔐 **Access Control** - Automatic AdminCap verification
- 🌤️ **Multi-City Support** - Add/update weather for any city worldwide
- 📡 **API Integration** - Fetch from OpenWeatherMap with one click
- 👁️ **Data Preview** - Review before publishing to blockchain
- 🔄 **Smart Updates** - Automatically adds new cities or updates existing ones
- ⌨️ **Keyboard Shortcuts** - Enter key support for quick fetching

### Wallet Integration
- 💼 **Sui Wallet Support** - Connect with any Sui-compatible wallet
- 🔌 **Auto-connect** - Remembers previous connections
- 🔄 **Network Switching** - Support for testnet, mainnet, devnet
- 📱 **Responsive** - Works on desktop and mobile

## Tech Stack

- **React 18.3** - UI framework
- **TypeScript 5.9** - Type safety
- **Vite 7.2** - Build tool and dev server
- **@mysten/dapp-kit 0.19.8** - Sui blockchain integration
- **@mysten/sui 1.44.0** - Sui SDK
- **Radix UI** - Component library
- **@tanstack/react-query** - Data fetching and caching
- **pnpm** - Package manager

## Prerequisites

- Node.js 18 or higher
- pnpm package manager
- Sui wallet browser extension
- OpenWeatherMap API key
- Deployed Weather Oracle contract

## Installation

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `frontend/` directory:

```env
VITE_OPENWEATHER_API_KEY=your_api_key_here
VITE_PACKAGE_ID=0x...deployed_package_id
VITE_WEATHER_ORACLE_ID=0x...weather_oracle_object_id
```

**Get Your Values:**
- **OpenWeatherMap API Key**: Sign up at https://openweathermap.org/api
- **Package ID**: From contract deployment output
- **Weather Oracle ID**: From contract deployment output (shared object)

### 3. Run Development Server

```bash
pnpm dev
```

Open http://localhost:5173

## Available Scripts

```bash
pnpm dev          # Start development server (port 5173)
pnpm build        # Build for production
pnpm preview      # Preview production build
pnpm lint         # Run ESLint
```

## Project Structure

```
frontend/
├── src/
│   ├── AdminPage.tsx        # Admin interface component
│   ├── UserPage.tsx         # User interface component
│   ├── App.tsx              # Main app with routing
│   ├── WalletStatus.tsx     # Wallet connection display
│   ├── OwnedObjects.tsx     # Display owned objects
│   ├── main.tsx             # App entry point
│   ├── networkConfig.ts     # Sui network configuration
│   └── vite-env.d.ts        # Vite type definitions
├── public/                  # Static assets
├── .env                     # Environment variables (create this)
├── .env.example             # Environment template
├── index.html              # HTML entry point
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript config
├── tsconfig.node.json      # TypeScript config for Node
├── vite.config.mts         # Vite configuration
├── IMPLEMENTATION.md       # Implementation details
└── README.md              # This file
```

## Usage Guide

### For Regular Users

1. **Open the App**
   - Navigate to http://localhost:5173 (or deployed URL)
   - Click "User View" tab (default)

2. **Search for a City**
   - Type city name in search box (e.g., "London", "Tokyo")
   - Press Enter or click "View Weather"

3. **View Weather Data**
   - See current conditions, temperature, wind, etc.
   - Data is read directly from blockchain

4. **Mint NFT (Optional)**
   - Click "Mint Weather NFT"
   - Approve transaction in wallet
   - NFT will be transferred to your wallet

### For Admins

1. **Connect Admin Wallet**
   - Connect wallet that owns AdminCap
   - If not admin, you'll see access denied message

2. **Navigate to Admin Panel**
   - Click "Admin Panel" tab

3. **Add/Update City Weather**
   - Enter city name
   - Click "Fetch Weather Data"
   - Review the preview
   - Click "Update On-Chain"
   - Approve transaction

## Environment Variables

All environment variables must be prefixed with `VITE_` to be exposed to the client:

```env
# Required
VITE_OPENWEATHER_API_KEY=        # OpenWeatherMap API key
VITE_PACKAGE_ID=                 # Deployed contract package ID
VITE_WEATHER_ORACLE_ID=          # WeatherOracle shared object ID
```

**Security Note:** These variables are exposed in the client bundle. Never include private keys or sensitive credentials.

## Troubleshooting

### "AdminCap not found" Error
- Ensure you're connected with the wallet that deployed the contract
- AdminCap is transferred to deployer on contract initialization
- Check your wallet owns an object of type `${PACKAGE_ID}::weather_oracle::AdminCap`

### "City not found" Error
- Verify city name spelling
- Try adding country code: `London,UK`
- Check OpenWeatherMap API key is valid
- Ensure API key has not exceeded rate limits

### "Failed to fetch weather data" from Blockchain
- City must be added by admin first
- Verify geo_id matches what's stored on-chain
- Check WEATHER_ORACLE_ID is correct
- Ensure contract is deployed on the network you're connected to

### Build Errors
- Delete `node_modules` and `pnpm-lock.yaml`
- Run `pnpm install` again
- Check Node.js version (18+)
- Verify all environment variables are set

## Building for Production

### 1. Build

```bash
pnpm build
```

Output goes to `dist/` folder.

### 2. Preview

```bash
pnpm preview
```

### 3. Deploy

Deploy the `dist/` folder to any static hosting:
- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront
- IPFS

**Important:** Set environment variables in your hosting platform.

## Resources

- [Sui dApp Kit Documentation](https://sdk.mystenlabs.com/dapp-kit)
- [Sui TypeScript SDK](https://sdk.mystenlabs.com/typescript)
- [Radix UI Documentation](https://www.radix-ui.com/themes/docs)
- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [OpenWeatherMap API Docs](https://openweathermap.org/current)

## Support

For detailed implementation notes, see [IMPLEMENTATION.md](IMPLEMENTATION.md)

For contract details, see [../contracts/README.md](../contracts/README.md)
