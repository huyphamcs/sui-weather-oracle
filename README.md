# Weather Oracle

A decentralized weather data oracle built on the Sui blockchain that integrates with OpenWeatherMap API to store and retrieve real-time weather information on-chain.

## Overview

Weather Oracle is a full-stack dApp that enables:
- **Admins** to fetch weather data from OpenWeatherMap and store it on the Sui blockchain
- **Users** to query on-chain weather data for any city and mint NFT snapshots of weather conditions
- **Transparent** and immutable weather data storage accessible to all

## Features

- 🌤️ **Real-time Weather Data** - Fetch current weather from OpenWeatherMap API
- 🔐 **Admin-Controlled Updates** - Only AdminCap holders can add/update weather data
- 🌍 **Multi-City Support** - Store and query weather data for any city worldwide
- 🎨 **Weather NFTs** - Mint permanent snapshots of weather conditions as NFTs
- 📊 **Comprehensive Data** - Temperature, pressure, humidity, wind, visibility, and more
- 🔗 **Blockchain-Verified** - All data stored immutably on Sui blockchain

## Project Structure

```
weather-oracle/
├── contracts/              # Sui Move smart contracts
│   ├── sources/
│   │   └── contracts.move  # Weather oracle implementation
│   ├── tests/
│   │   └── contracts_tests.move
│   ├── Move.toml
│   └── README.md
├── frontend/               # React dApp interface
│   ├── src/
│   │   ├── AdminPage.tsx   # Admin interface
│   │   ├── UserPage.tsx    # User interface
│   │   └── App.tsx         # Main app
│   ├── package.json
│   ├── README.md
│   └── IMPLEMENTATION.md
├── .github/
│   └── instructions/
│       └── codacy.instructions.md
├── CLAUDE.md               # Development guidelines
├── prompt.md               # Original requirements
└── README.md               # This file
```

## Technology Stack

### Smart Contract
- **Sui Move** (edition 2024.beta)
- **Dynamic Object Fields** for scalable city storage
- **Capability-based access control** with AdminCap

### Frontend
- **React 18.3** with TypeScript
- **Vite** for fast development and building
- **Radix UI** for component library
- **@mysten/dapp-kit** for Sui blockchain integration
- **pnpm** for package management

## Quick Start

### Prerequisites

- [Sui CLI](https://docs.sui.io/build/install) installed
- [Node.js](https://nodejs.org/) (v18 or higher)
- [pnpm](https://pnpm.io/) package manager
- OpenWeatherMap API key ([get one free](https://openweathermap.org/api))

### 1. Deploy Smart Contract

```bash
cd contracts
sui move build
sui client publish --gas-budget 100000000
```

**Important:** Save the following from deployment output:
- Package ID
- WeatherOracle shared object ID
- AdminCap object ID (transferred to deployer)

### 2. Configure Frontend

Create `frontend/.env`:

```env
VITE_OPENWEATHER_API_KEY=your_openweathermap_api_key
VITE_PACKAGE_ID=deployed_package_id
VITE_WEATHER_ORACLE_ID=deployed_weather_oracle_object_id
```

### 3. Run Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Open http://localhost:5173 in your browser.

## Usage

### For Admins

1. **Connect Wallet** - Connect your Sui wallet (must own AdminCap)
2. **Navigate to Admin Panel** - Click the "Admin Panel" tab
3. **Enter City Name** - Type any city name (e.g., "London", "Tokyo", "Paris")
4. **Fetch Weather Data** - Click "Fetch Weather Data" to retrieve from API
5. **Review Preview** - Check the weather data details
6. **Update On-Chain** - Click "Update On-Chain" to store on blockchain

### For Users

1. **Navigate to User View** - Default tab when opening the app
2. **Search City** - Enter a city name in the search field
3. **View Weather** - Click "View Weather" to load on-chain data
4. **Mint NFT** (Optional) - Click "Mint Weather NFT" to create a snapshot

## Architecture

### Smart Contract Design

**Core Components:**
- `WeatherOracle` - Shared object containing oracle metadata
- `CityWeatherOracle` - Weather data for individual cities (stored as dynamic fields)
- `WeatherNFT` - Transferable NFT snapshots of weather data
- `AdminCap` - Capability object for admin privileges

**Key Functions:**
- `add_city()` - Initialize a new city (admin only)
- `update()` - Update weather data (admin only)
- `remove()` - Delete a city (admin only)
- `get_city_by_oracle()` - Query city weather (public)
- `mint_weather_nft()` - Create NFT snapshot (public, requires signature)

### Data Flow

1. **Admin Flow:**
   ```
   Admin → OpenWeatherMap API → Preview → Blockchain (add_city/update)
   ```

2. **User Flow:**
   ```
   User → Search City → Query geo_id → Blockchain → Display Weather
   ```

### API to Contract Mapping

Weather data from OpenWeatherMap is mapped to on-chain storage:

| API Field | Contract Field | Notes |
|-----------|---------------|-------|
| `id` | `geo_id` | Unique city identifier |
| `name` | `name` | City name |
| `sys.country` | `country` | Country code |
| `coord.lat` | `latitude` + `is_positive_latitude` | Scaled by 100 |
| `coord.lon` | `longtitude` + `is_positive_longtitude` | Scaled by 100 |
| `weather[0].id` | `weather_id` | Weather condition code |
| `main.temp` | `temp` | Kelvin, scaled by 100 |
| `main.pressure` | `pressure` | hPa |
| `main.humidity` | `humidity` | Percentage |
| `visibility` | `visibility` | Meters |
| `wind.speed` | `wind_speed` | m/s, scaled by 100 |
| `wind.deg` | `wind_deg` | Degrees |
| `wind.gust` | `wind_gust` | Optional, m/s scaled by 100 |
| `clouds.all` | `clouds` | Percentage |
| `dt` | `dt` | Unix timestamp |

## Development

### Build Commands

**Contracts:**
```bash
cd contracts
sui move build          # Compile
sui move test           # Run tests
```

**Frontend:**
```bash
cd frontend
pnpm install           # Install dependencies
pnpm dev              # Development server
pnpm build            # Production build
pnpm preview          # Preview production build
```

### Testing

**Smart Contract Tests:**
```bash
cd contracts
sui move test --filter test_name  # Run specific test
```

**Frontend Type Checking:**
```bash
cd frontend
pnpm build  # Runs TypeScript compiler
```

## Known Issues

1. **Bug in contracts.move:189** - The `mint_weather_nft()` function incorrectly copies `minted_city.temp` to the `pressure` field. Should be `pressure: minted_city.pressure,`

## Security Considerations

- All admin operations require AdminCap ownership verification
- AdminCap is transferred to deployer on contract initialization
- Only the AdminCap holder can add, update, or remove cities
- NFT minting and data queries are public operations
- No sensitive data should be stored in environment variables in version control

## Contributing

This project uses Codacy for code quality analysis:
- Run Codacy CLI after file edits: `codacy analyze --directory contracts/sources/`
- Security checks required after dependency installations
- See [.github/instructions/codacy.instructions.md](.github/instructions/codacy.instructions.md)

## Resources

- [Sui Documentation](https://docs.sui.io/)
- [OpenWeatherMap API](https://openweathermap.org/api)
- [Move Language](https://move-language.github.io/move/)
- [@mysten/dapp-kit](https://sdk.mystenlabs.com/dapp-kit)
- [Radix UI](https://www.radix-ui.com/)

## License

This project is provided as-is for educational and development purposes.

## Support

For issues or questions:
- Smart Contract: See [contracts/README.md](contracts/README.md)
- Frontend: See [frontend/README.md](frontend/README.md)
- Development Guide: See [CLAUDE.md](CLAUDE.md)
