In the current front-end, keep the connect wallet feature and remove the show object section. Take a look at the smartcontract (I deployed it) in the @contracts/ folder, we use the current weather data api of Open Weather Map to fetch the data using this API: 
    https://api.openweathermap.org/data/2.5/weather?q={city name}&appid={API key}
where API key is included in the .env file, and city name should be "Ho Chi Minh City. The API response should look like this:
``` json
{
  "coord": {
    "lon": 106.6667,
    "lat": 10.75
  },
  "weather": [
    {
      "id": 800,
      "main": "Clear",
      "description": "clear sky",
      "icon": "01d"
    }
  ],
  "base": "stations",
  "main": {
    "temp": 304.3,
    "feels_like": 308.06,
    "temp_min": 303.16,
    "temp_max": 304.3,
    "pressure": 1011,
    "humidity": 59,
    "sea_level": 1011,
    "grnd_level": 1011
  },
  "visibility": 10000,
  "wind": {
    "speed": 2.68,
    "deg": 317,
    "gust": 4.02
  },
  "clouds": {
    "all": 0
  },
  "dt": 1763091662,
  "sys": {
    "type": 2,
    "id": 2093009,
    "country": "VN",
    "sunrise": 1763074114,
    "sunset": 1763116025
  },
  "timezone": 25200,
  "id": 1566083,
  "name": "Ho Chi Minh City",
  "cod": 200
}
```
This dapp will have a user page and an admin page. In the admin page, include the "Fetch" button and only response the contract owner (AdminCap). When clicked, the API will be called and the "update" function will be called (check if the CityWeatherOracle object existed, if yes: call to the update function in the contract to update new data from the API, otherwise, call to the add_city function before update it, all the information for the CityWeatherOracle object can be added and updated using the API).

In the user page, it uses the get_city_by_oracle function to fetch the city weather data and show to the front end. geo_id of Ho Chi Minh City is taken from the API response.

Remember: only the admin weather update feature is sign-transaction required.

The logic of checking the admin is that we check if there is any object that has the type ${PACKAGE_ID}::weather_oracle::AdminCap in the current address. If yes, this user is the admin
