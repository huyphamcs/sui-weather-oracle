# Weather Oracle Smart Contract

Sui Move smart contract for storing and managing weather data on-chain with capability-based access control.

## Overview

This Move module implements a decentralized weather oracle that:
- Stores weather data for multiple cities as dynamic object fields
- Uses AdminCap for access control
- Allows public queries and NFT minting
- Integrates with OpenWeatherMap API data format

## Contract Structure

### Core Data Types

#### `AdminCap`
```move
public struct AdminCap has key, store {
    id: UID,
}
```
Capability object granting admin privileges. Transferred to deployer on initialization.

#### `WeatherOracle`
```move
public struct WeatherOracle has key {
    id: UID,
    address: address,
    name: String,
    description: String,
}
```
Shared object serving as the central oracle registry. Cities are stored as dynamic object fields indexed by `geo_id`.

#### `CityWeatherOracle`
```move
public struct CityWeatherOracle has key, store {
    id: UID,
    geo_id: u64,
    name: String,
    country: String,
    latitude: u64,
    is_positive_latitude: bool,
    longtitude: u64,
    is_positive_longtitude: bool,
    weather_id: u64,
    temp: u64,
    pressure: u64,
    humidity: u64,
    visibility: u64,
    wind_speed: u64,
    wind_deg: u64,
    wind_gust: Option<u64>,
    clouds: u64,
    dt: u64,
}
```
Weather data for a specific city. Stored as a dynamic field on WeatherOracle.

#### `WeatherNFT`
```move
public struct WeatherNFT has key, store {
    // Same fields as CityWeatherOracle
}
```
Transferable NFT containing a snapshot of weather data at minting time.

## Public Functions

### Admin Functions (Require AdminCap)

#### `add_city`
```move
public fun add_city(
    _: &AdminCap,
    oracle: &mut WeatherOracle,
    geo_id: u64,
    name: String,
    country: String,
    latitude: u64,
    positive_latitude: bool,
    longtitude: u64,
    positive_longtitude: bool,
    ctx: &mut TxContext,
)
```
Initialize a new city with basic geographic information. Weather data fields are set to zero/none.

**Parameters:**
- `geo_id` - Unique city identifier from OpenWeatherMap
- `name` - City name
- `country` - Country code
- `latitude` - Latitude value (scaled by 100)
- `positive_latitude` - True if north, false if south
- `longtitude` - Longitude value (scaled by 100)
- `positive_longtitude` - True if east, false if west

#### `update`
```move
public fun update(
    _: &AdminCap,
    oracle: &mut WeatherOracle,
    _geo_id: u64,
    _weather_id: u64,
    _temp: u64,
    _pressure: u64,
    _humidity: u64,
    _visibility: u64,
    _wind_speed: u64,
    _wind_deg: u64,
    _wind_gust: Option<u64>,
    _clouds: u64,
    _dt: u64,
)
```
Update weather metrics for an existing city.

**Parameters:**
- `_geo_id` - City identifier
- `_weather_id` - Weather condition code
- `_temp` - Temperature in Kelvin (scaled by 100)
- `_pressure` - Atmospheric pressure in hPa
- `_humidity` - Humidity percentage
- `_visibility` - Visibility in meters
- `_wind_speed` - Wind speed in m/s (scaled by 100)
- `_wind_deg` - Wind direction in degrees
- `_wind_gust` - Wind gust speed (optional, scaled by 100)
- `_clouds` - Cloud coverage percentage
- `_dt` - Unix timestamp

#### `remove`
```move
public fun remove(
    _: &AdminCap,
    oracle: &mut WeatherOracle,
    geo_id: u64
)
```
Remove a city from the oracle and delete its data.

### Public Functions

#### `get_city_by_oracle`
```move
public fun get_city_by_oracle(oracle: &WeatherOracle, geo_id: u64): &CityWeatherOracle
```
Query weather data for a specific city by geo_id.

**Returns:** Reference to CityWeatherOracle

#### `mint_weather_nft`
```move
public fun mint_weather_nft(oracle: &WeatherOracle, geo_id: u64, ctx: &mut TxContext)
```
Mint an NFT snapshot of current weather data for a city.

**Note:** ⚠️ Bug at line 189 - copies `temp` to `pressure` field instead of `minted_city.pressure`

#### Getter Functions
Individual getter functions for each weather attribute:
- `get_city_name(oracle, geo_id): String`
- `get_city_country(oracle, geo_id): String`
- `get_city_latitude(oracle, geo_id): u64`
- `get_city_is_positive_latitude(oracle, geo_id): bool`
- `get_city_longtitude(oracle, geo_id): u64`
- `get_city_is_positive_longtitude(oracle, geo_id): bool`
- `get_city_weather_id(oracle, geo_id): u64`
- `get_city_temp(oracle, geo_id): u64`
- `get_city_pressure(oracle, geo_id): u64`
- `get_city_humidity(oracle, geo_id): u64`
- `get_city_visibility(oracle, geo_id): u64`
- `get_city_wind_speed(oracle, geo_id): u64`
- `get_city_wind_deg(oracle, geo_id): u64`
- `get_city_wind_gust(oracle, geo_id): Option<u64>`
- `get_city_clouds(oracle, geo_id): u64`
- `get_city_date_time(oracle, geo_id): u64`

## Data Scaling

Several fields are scaled to preserve precision when storing as integers:

| Field | Scaling | Example |
|-------|---------|---------|
| `temp` | × 100 | 304.15K → 30415 |
| `latitude` | × 100 | 10.75° → 1075 |
| `longtitude` | × 100 | 106.67° → 10667 |
| `wind_speed` | × 100 | 2.68 m/s → 268 |
| `wind_gust` | × 100 | 4.02 m/s → 402 |

## Building and Testing

### Build
```bash
sui move build
```

### Run All Tests
```bash
sui move test
```

### Run Specific Test
```bash
sui move test --filter test_add_city
```

### Publish to Network
```bash
sui client publish --gas-budget 100000000
```

**After publishing, save:**
- Package ID
- WeatherOracle shared object ID
- AdminCap object ID (in your wallet)

## Integration with OpenWeatherMap

### Data Mapping

When receiving data from OpenWeatherMap API, map fields as follows:

```javascript
// API Response → Contract Parameters
{
  id: 1566083,              // → geo_id
  name: "Ho Chi Minh City", // → name
  sys: { country: "VN" },   // → country
  coord: {
    lat: 10.75,             // → latitude: 1075, is_positive_latitude: true
    lon: 106.67             // → longtitude: 10667, is_positive_longtitude: true
  },
  weather: [{ id: 800 }],   // → weather_id
  main: {
    temp: 304.3,            // → temp: 30430 (Kelvin * 100)
    pressure: 1011,         // → pressure: 1011
    humidity: 59            // → humidity: 59
  },
  visibility: 10000,        // → visibility: 10000
  wind: {
    speed: 2.68,            // → wind_speed: 268 (* 100)
    deg: 317,               // → wind_deg: 317
    gust: 4.02              // → wind_gust: Some(402) (* 100)
  },
  clouds: { all: 0 },       // → clouds: 0
  dt: 1763091662            // → dt: 1763091662
}
```

### Coordinate Handling

Coordinates are stored as absolute values with sign booleans:
```move
// Positive latitude (North)
latitude: 1075,              // 10.75°N
is_positive_latitude: true

// Negative latitude (South)
latitude: 3387,              // 33.87°S
is_positive_latitude: false

// Positive longitude (East)
longtitude: 15124,           // 151.24°E
is_positive_longtitude: true

// Negative longitude (West)
longtitude: 7428,            // 74.28°W
is_positive_longtitude: false
```

## Usage Examples

### Add a New City (Admin)
```typescript
const tx = new Transaction();
tx.moveCall({
  target: `${PACKAGE_ID}::weather_oracle::add_city`,
  arguments: [
    tx.object(adminCapId),
    tx.object(weatherOracleId),
    tx.pure.u64(1566083),              // geo_id
    tx.pure.string("Ho Chi Minh City"), // name
    tx.pure.string("VN"),               // country
    tx.pure.u64(1075),                  // latitude
    tx.pure.bool(true),                 // is_positive_latitude
    tx.pure.u64(10667),                 // longtitude
    tx.pure.bool(true),                 // is_positive_longtitude
  ],
});
```

### Update Weather Data (Admin)
```typescript
const tx = new Transaction();
tx.moveCall({
  target: `${PACKAGE_ID}::weather_oracle::update`,
  arguments: [
    tx.object(adminCapId),
    tx.object(weatherOracleId),
    tx.pure.u64(1566083),               // geo_id
    tx.pure.u64(800),                   // weather_id
    tx.pure.u64(30430),                 // temp (304.3K * 100)
    tx.pure.u64(1011),                  // pressure
    tx.pure.u64(59),                    // humidity
    tx.pure.u64(10000),                 // visibility
    tx.pure.u64(268),                   // wind_speed (2.68 * 100)
    tx.pure.u64(317),                   // wind_deg
    tx.pure.option("u64", 402),         // wind_gust (4.02 * 100)
    tx.pure.u64(0),                     // clouds
    tx.pure.u64(1763091662),            // dt
  ],
});
```

### Query Weather Data (Public)
```typescript
const suiClient = useSuiClient();
const data = await suiClient.getDynamicFieldObject({
  parentId: weatherOracleId,
  name: {
    type: "u64",
    value: "1566083"
  },
});
// Access fields via data.data.content.fields
```

### Mint Weather NFT (Public)
```typescript
const tx = new Transaction();
tx.moveCall({
  target: `${PACKAGE_ID}::weather_oracle::mint_weather_nft`,
  arguments: [
    tx.object(weatherOracleId),
    tx.pure.u64(1566083),  // geo_id
  ],
});
```

## Known Issues

### Bug in mint_weather_nft (Line 189)
```move
// Current (incorrect):
pressure: minted_city.temp,

// Should be:
pressure: minted_city.pressure,
```

The NFT minting function incorrectly copies the temperature value to the pressure field.

**Workaround:** Fix before deployment or redeploy with corrected code.

## Security Considerations

1. **AdminCap Protection**
   - Only the AdminCap holder can modify data
   - Keep AdminCap private key secure
   - Consider multi-sig for production

2. **Data Validation**
   - No input validation on-chain (relies on off-chain validation)
   - Ensure data is validated before calling contract functions

3. **Dynamic Field Access**
   - Accessing non-existent geo_id will abort transaction
   - Check existence before querying in production applications

## Testing

Example test structure:
```move
#[test]
fun test_add_city() {
    // Create test scenario
    // Call add_city
    // Verify city was added
    // Query and check data
}

#[test]
fun test_update() {
    // Add city first
    // Call update with new data
    // Query and verify updated values
}
```

See [tests/contracts_tests.move](tests/contracts_tests.move) for full test suite.

## Module Information

- **Module Name:** `weather_oracle`
- **Address:** `0x0` (development) - replace with actual address after deployment
- **Edition:** 2024.beta
- **Dependencies:** Sui Standard Library

## Resources

- [Sui Move Documentation](https://docs.sui.io/build/move)
- [Dynamic Fields Guide](https://docs.sui.io/build/programming-with-objects/dynamic-fields)
- [Capability Pattern](https://examples.sui.io/patterns/capability.html)
- [OpenWeatherMap API Docs](https://openweathermap.org/current)
