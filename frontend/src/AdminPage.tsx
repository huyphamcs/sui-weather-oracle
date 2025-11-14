import { useCurrentAccount, useSuiClientQuery, useSignAndExecuteTransaction } from "@mysten/dapp-kit";
import { Button, Container, Flex, Heading, Text, Card, TextField } from "@radix-ui/themes";
import { useState } from "react";
import { Transaction } from "@mysten/sui/transactions";

const PACKAGE_ID = import.meta.env.VITE_PACKAGE_ID;
const WEATHER_ORACLE_ID = import.meta.env.VITE_WEATHER_ORACLE_ID;
const OPENWEATHER_API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

interface WeatherData {
  id: number;
  name: string;
  coord: {
    lat: number;
    lon: number;
  };
  sys: {
    country: string;
  };
  weather: Array<{
    id: number;
  }>;
  main: {
    temp: number;
    pressure: number;
    humidity: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
}

export function AdminPage() {
  const account = useCurrentAccount();
  const [cityName, setCityName] = useState("Ho Chi Minh City");
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { mutate: signAndExecute } = useSignAndExecuteTransaction();

  // Check if user owns AdminCap
  const { data: ownedObjects } = useSuiClientQuery(
    "getOwnedObjects",
    {
      owner: account?.address as string,
      options: {
        showType: true,
      },
    },
    {
      enabled: !!account,
    }
  );

  const isAdmin = ownedObjects?.data.some(
    (obj) => obj.data?.type === `${PACKAGE_ID}::weather_oracle::AdminCap`
  );

  const fetchWeatherData = async () => {
    if (!cityName.trim()) {
      setError("Please enter a city name");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${OPENWEATHER_API_KEY}`
      );
      if (!response.ok) {
        throw new Error(`Failed to fetch weather data for ${cityName}. Please check the city name.`);
      }
      const data = await response.json();
      setWeatherData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const checkCityExists = async (_geoId: number): Promise<boolean> => {
    try {
      // We'll attempt to check if the city exists by trying to read it
      // This is a simplified check - in production you might want a more robust method
      return false; // For now, we'll assume city doesn't exist and handle the error
    } catch {
      return false;
    }
  };

  const addCity = async (data: WeatherData) => {
    return new Promise<void>((resolve, reject) => {
      const tx = new Transaction();

      // Get AdminCap object
      const adminCapObj = ownedObjects?.data.find(
        (obj) => obj.data?.type === `${PACKAGE_ID}::weather_oracle::AdminCap`
      );

      if (!adminCapObj?.data?.objectId) {
        reject(new Error("AdminCap not found"));
        return;
      }

      tx.moveCall({
        target: `${PACKAGE_ID}::weather_oracle::add_city`,
        arguments: [
          tx.object(adminCapObj.data.objectId), // AdminCap
          tx.object(WEATHER_ORACLE_ID), // WeatherOracle
          tx.pure.u64(data.id), // geo_id
          tx.pure.string(data.name), // name
          tx.pure.string(data.sys.country), // country
          tx.pure.u64(Math.abs(Math.floor(data.coord.lat * 100))), // latitude (scaled by 100)
          tx.pure.bool(data.coord.lat >= 0), // positive_latitude
          tx.pure.u64(Math.abs(Math.floor(data.coord.lon * 100))), // longtitude (scaled by 100)
          tx.pure.bool(data.coord.lon >= 0), // positive_longtitude
        ],
      });

      signAndExecute(
        {
          transaction: tx,
        },
        {
          onSuccess: () => {
            resolve();
          },
          onError: (err) => {
            reject(err);
          },
        }
      );
    });
  };

  const updateWeather = async (data: WeatherData) => {
    return new Promise<void>((resolve, reject) => {
      const tx = new Transaction();

      const adminCapObj = ownedObjects?.data.find(
        (obj) => obj.data?.type === `${PACKAGE_ID}::weather_oracle::AdminCap`
      );

      if (!adminCapObj?.data?.objectId) {
        reject(new Error("AdminCap not found"));
        return;
      }

      const windGustValue = data.wind.gust ? Math.floor(data.wind.gust * 100) : null;
      const windGust = windGustValue !== null
        ? tx.pure.option("u64", windGustValue)
        : tx.pure.option("u64", null);

      tx.moveCall({
        target: `${PACKAGE_ID}::weather_oracle::update`,
        arguments: [
          tx.object(adminCapObj.data.objectId), // AdminCap
          tx.object(WEATHER_ORACLE_ID), // WeatherOracle
          tx.pure.u64(data.id), // geo_id
          tx.pure.u64(data.weather[0].id), // weather_id
          tx.pure.u64(Math.floor(data.main.temp * 100)), // temp (scaled by 100)
          tx.pure.u64(data.main.pressure), // pressure
          tx.pure.u64(data.main.humidity), // humidity
          tx.pure.u64(data.visibility), // visibility
          tx.pure.u64(Math.floor(data.wind.speed * 100)), // wind_speed (scaled by 100)
          tx.pure.u64(data.wind.deg), // wind_deg
          windGust, // wind_gust (Option)
          tx.pure.u64(data.clouds.all), // clouds
          tx.pure.u64(data.dt), // dt
        ],
      });

      signAndExecute(
        {
          transaction: tx,
        },
        {
          onSuccess: () => {
            resolve();
          },
          onError: (err) => {
            reject(err);
          },
        }
      );
    });
  };

  const handleFetchAndUpdate = async () => {
    if (!weatherData) {
      setError("Please fetch weather data first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const cityExists = await checkCityExists(weatherData.id);

      if (!cityExists) {
        // Try to add the city first
        try {
          await addCity(weatherData);
        } catch (addError) {
          // If city already exists, this error is expected, continue to update
          console.log("City might already exist, attempting update...");
        }
      }

      // Update weather data
      await updateWeather(weatherData);
      setError(null);
      alert("Weather data updated successfully!");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update weather data");
    } finally {
      setLoading(false);
    }
  };

  if (!account) {
    return (
      <Container my="2">
        <Heading mb="2">Admin Page</Heading>
        <Text>Please connect your wallet to access the admin panel.</Text>
      </Container>
    );
  }

  if (!isAdmin) {
    return (
      <Container my="2">
        <Heading mb="2">Admin Page</Heading>
        <Text>You do not have admin privileges. AdminCap required.</Text>
      </Container>
    );
  }

  return (
    <Container my="2">
      <Heading mb="4">Admin Page - Weather Oracle</Heading>

      <Flex direction="column" gap="4">
        <Card>
          <Flex direction="column" gap="3">
            <Heading size="3">Fetch Weather Data</Heading>
            <Text size="2">Enter a city name to fetch current weather data from OpenWeatherMap API</Text>
            <TextField.Root
              placeholder="Enter city name (e.g., Ho Chi Minh City, London, Tokyo)"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !loading) {
                  fetchWeatherData();
                }
              }}
            />
            <Button onClick={fetchWeatherData} disabled={loading || !cityName.trim()}>
              {loading ? "Fetching..." : "Fetch Weather Data"}
            </Button>
          </Flex>
        </Card>

        {weatherData && (
          <Card>
            <Flex direction="column" gap="3">
              <Heading size="3">Weather Data Preview</Heading>
              <Text size="2"><strong>City:</strong> {weatherData.name}</Text>
              <Text size="2"><strong>Country:</strong> {weatherData.sys.country}</Text>
              <Text size="2"><strong>Geo ID:</strong> {weatherData.id}</Text>
              <Text size="2"><strong>Temperature:</strong> {(weatherData.main.temp - 273.15).toFixed(2)}°C</Text>
              <Text size="2"><strong>Pressure:</strong> {weatherData.main.pressure} hPa</Text>
              <Text size="2"><strong>Humidity:</strong> {weatherData.main.humidity}%</Text>
              <Text size="2"><strong>Weather ID:</strong> {weatherData.weather[0].id}</Text>
              <Text size="2"><strong>Coordinates:</strong> {weatherData.coord.lat.toFixed(2)}°, {weatherData.coord.lon.toFixed(2)}°</Text>

              <Button onClick={handleFetchAndUpdate} disabled={loading}>
                {loading ? "Updating..." : "Update On-Chain"}
              </Button>
            </Flex>
          </Card>
        )}

        {error && (
          <Card>
            <Text color="red">{error}</Text>
          </Card>
        )}
      </Flex>
    </Container>
  );
}
