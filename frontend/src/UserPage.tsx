import { useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit";
import { Button, Container, Flex, Heading, Text, Card, TextField } from "@radix-ui/themes";
import { useState, useEffect } from "react";
import { Transaction } from "@mysten/sui/transactions";

const PACKAGE_ID = import.meta.env.VITE_PACKAGE_ID;
const WEATHER_ORACLE_ID = import.meta.env.VITE_WEATHER_ORACLE_ID;
const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

interface CityWeatherData {
  geo_id: number;
  name: string;
  country: string;
  latitude: number;
  is_positive_latitude: boolean;
  longtitude: number;
  is_positive_longtitude: boolean;
  weather_id: number;
  temp: number;
  pressure: number;
  humidity: number;
  visibility: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust: number | null;
  clouds: number;
  dt: number;
}

export function UserPage() {
  const [cityName, setCityName] = useState("Ho Chi Minh City");
  const [geoId, setGeoId] = useState<number | null>(null);
  const [weatherData, setWeatherData] = useState<CityWeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();
  const suiClient = useSuiClient();

  // Fetch geo_id from OpenWeatherMap API
  const fetchGeoId = async (city: string) => {
    setLoading(true);
    setError(null);
    setWeatherData(null);

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}`
      );
      if (!response.ok) {
        throw new Error(`City "${city}" not found. Please check the city name.`);
      }
      const data = await response.json();
      setGeoId(data.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch city data");
      setGeoId(null);
      setLoading(false);
    }
  };

  // Initial fetch on mount
  useEffect(() => {
    fetchGeoId("Ho Chi Minh City");
  }, []);

  useEffect(() => {
    const fetchWeatherData = async () => {
      if (!geoId) return;

      setLoading(true);
      setError(null);

      try {
        // Query the dynamic field for the city
        const data = await suiClient.getDynamicFieldObject({
          parentId: WEATHER_ORACLE_ID,
          name: {
            type: "u64",
            value: geoId.toString(),
          },
        });

        if (data?.data?.content && "fields" in data.data.content) {
          const fields = data.data.content.fields as any;
          setWeatherData({
            geo_id: Number(fields.geo_id),
            name: fields.name,
            country: fields.country,
            latitude: Number(fields.latitude),
            is_positive_latitude: fields.is_positive_latitude,
            longtitude: Number(fields.longtitude),
            is_positive_longtitude: fields.is_positive_longtitude,
            weather_id: Number(fields.weather_id),
            temp: Number(fields.temp),
            pressure: Number(fields.pressure),
            humidity: Number(fields.humidity),
            visibility: Number(fields.visibility),
            wind_speed: Number(fields.wind_speed),
            wind_deg: Number(fields.wind_deg),
            wind_gust: fields.wind_gust ? Number(fields.wind_gust) : null,
            clouds: Number(fields.clouds),
            dt: Number(fields.dt),
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch weather data");
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, [geoId, suiClient]);

  const handleMintNFT = () => {
    if (!geoId) {
      setError("Geo ID not available");
      return;
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::weather_oracle::mint_weather_nft`,
      arguments: [
        tx.object(WEATHER_ORACLE_ID), // WeatherOracle
        tx.pure.u64(geoId), // geo_id
      ],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: () => {
          alert("Weather NFT minted successfully!");
        },
        onError: (err) => {
          setError(err.message);
        },
      }
    );
  };

  const formatTemperature = (temp: number) => {
    // Temperature is stored scaled by 100 and in Kelvin
    const kelvin = temp / 100;
    const celsius = kelvin - 273.15;
    return celsius.toFixed(2);
  };

  const formatWindSpeed = (speed: number) => {
    // Wind speed is stored scaled by 100
    return (speed / 100).toFixed(2);
  };

  const formatCoordinate = (value: number, isPositive: boolean) => {
    // Coordinates are stored scaled by 100
    const coord = value / 100;
    return isPositive ? coord.toFixed(2) : (-coord).toFixed(2);
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  const getWeatherDescription = (weatherId: number) => {
    // Simplified weather descriptions based on OpenWeatherMap weather condition codes
    if (weatherId >= 200 && weatherId < 300) return "Thunderstorm";
    if (weatherId >= 300 && weatherId < 400) return "Drizzle";
    if (weatherId >= 500 && weatherId < 600) return "Rain";
    if (weatherId >= 600 && weatherId < 700) return "Snow";
    if (weatherId >= 700 && weatherId < 800) return "Atmosphere";
    if (weatherId === 800) return "Clear";
    if (weatherId > 800) return "Clouds";
    return "Unknown";
  };

  return (
    <Container my="2">
      <Heading mb="4">Weather Oracle - User View</Heading>

      <Flex direction="column" gap="4">
        <Card>
          <Flex direction="column" gap="3">
            <Heading size="3">Search City Weather</Heading>
            <Text size="2">Enter a city name to view its weather data from the blockchain</Text>
            <TextField.Root
              placeholder="Enter city name (e.g., Ho Chi Minh City, London, Tokyo)"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && cityName.trim() && !loading) {
                  fetchGeoId(cityName);
                }
              }}
            />
            <Button
              onClick={() => fetchGeoId(cityName)}
              disabled={loading || !cityName.trim()}
            >
              {loading ? "Loading..." : "View Weather"}
            </Button>
          </Flex>
        </Card>

        {error && (
          <Card>
            <Text color="red">{error}</Text>
          </Card>
        )}

        {weatherData && (
          <>
            <Card>
              <Flex direction="column" gap="3">
                <Heading size="4">{weatherData.name}, {weatherData.country}</Heading>
                <Text size="2" color="gray">Last updated: {formatTimestamp(weatherData.dt)}</Text>
              </Flex>
            </Card>

        <Card>
          <Flex direction="column" gap="2">
            <Heading size="3">Current Conditions</Heading>
            <Text size="3"><strong>Weather:</strong> {getWeatherDescription(weatherData.weather_id)} (ID: {weatherData.weather_id})</Text>
            <Text size="3"><strong>Temperature:</strong> {formatTemperature(weatherData.temp)}°C</Text>
            <Text size="2"><strong>Pressure:</strong> {weatherData.pressure} hPa</Text>
            <Text size="2"><strong>Humidity:</strong> {weatherData.humidity}%</Text>
            <Text size="2"><strong>Visibility:</strong> {weatherData.visibility} meters</Text>
            <Text size="2"><strong>Cloudiness:</strong> {weatherData.clouds}%</Text>
          </Flex>
        </Card>

        <Card>
          <Flex direction="column" gap="2">
            <Heading size="3">Wind Information</Heading>
            <Text size="2"><strong>Speed:</strong> {formatWindSpeed(weatherData.wind_speed)} m/s</Text>
            <Text size="2"><strong>Direction:</strong> {weatherData.wind_deg}°</Text>
            {weatherData.wind_gust && (
              <Text size="2"><strong>Gust:</strong> {formatWindSpeed(weatherData.wind_gust)} m/s</Text>
            )}
          </Flex>
        </Card>

        <Card>
          <Flex direction="column" gap="2">
            <Heading size="3">Location</Heading>
            <Text size="2">
              <strong>Coordinates:</strong>{" "}
              {formatCoordinate(weatherData.latitude, weatherData.is_positive_latitude)}°{" "}
              {weatherData.is_positive_latitude ? "N" : "S"},{" "}
              {formatCoordinate(weatherData.longtitude, weatherData.is_positive_longtitude)}°{" "}
              {weatherData.is_positive_longtitude ? "E" : "W"}
            </Text>
            <Text size="2"><strong>Geo ID:</strong> {weatherData.geo_id}</Text>
          </Flex>
        </Card>

            <Card>
              <Flex direction="column" gap="3">
                <Heading size="3">Mint Weather NFT</Heading>
                <Text size="2">Create a permanent snapshot of the current weather data as an NFT</Text>
                <Button onClick={handleMintNFT}>
                  Mint Weather NFT
                </Button>
              </Flex>
            </Card>
          </>
        )}
      </Flex>
    </Container>
  );
}
