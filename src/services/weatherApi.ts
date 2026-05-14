import { WeatherData, DailyForecast, LocationResult, getWeatherInfo } from "../types/weather";

const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_BASE = "https://api.open-meteo.com/v1/forecast";

export async function searchLocations(
  query: string
): Promise<LocationResult[]> {
  const url = `${GEOCODING_BASE}?name=${encodeURIComponent(
    query
  )}&count=5&language=en&format=json`;
  const res = await fetch(url);
  const data = await res.json();

  if (!data.results) return [];

  return data.results.map((r: any) => ({
    name: r.name,
    country: r.country || "",
    state: r.admin1 || "",
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function fetchWeather(
  latitude: number,
  longitude: number
): Promise<{ current: WeatherData; daily: DailyForecast[] }> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily:
      "temperature_2m_max,temperature_2m_min,weather_code",
    timezone: "auto",
    forecast_days: "7",
  });

  const url = `${WEATHER_BASE}?${params.toString()}`;
  const res = await fetch(url);
  const data = await res.json();

  const currentCode = data.current.weather_code;
  const currentInfo = getWeatherInfo(currentCode);

  const current: WeatherData = {
    temperature: data.current.temperature_2m,
    feelsLike: data.current.apparent_temperature,
    humidity: data.current.relative_humidity_2m,
    windSpeed: data.current.wind_speed_10m,
    weatherCode: currentCode,
    weatherDescription: currentInfo.description,
    iconName: currentInfo.icon,
  };

  const daily: DailyForecast[] = data.daily.time.map(
    (date: string, i: number) => {
      const code = data.daily.weather_code[i];
      const info = getWeatherInfo(code);
      return {
        date,
        maxTemp: data.daily.temperature_2m_max[i],
        minTemp: data.daily.temperature_2m_min[i],
        weatherCode: code,
        weatherDescription: info.description,
        iconName: info.icon,
      };
    }
  );

  return { current, daily };
}
