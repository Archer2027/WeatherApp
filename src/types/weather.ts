// WMO Weather Codes mapped to human-readable descriptions and icon names
export interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  weatherDescription: string;
  iconName: string;
}

export interface DailyForecast {
  date: string;
  maxTemp: number;
  minTemp: number;
  weatherCode: number;
  weatherDescription: string;
  iconName: string;
}

export interface LocationResult {
  name: string;
  country: string;
  state?: string;
  latitude: number;
  longitude: number;
}

// WMO Weather interpretation codes
// https://open-meteo.com/en/docs
const weatherCodeMap: Record<
  number,
  { description: string; icon: string }
> = {
  0: { description: "Clear sky", icon: "sunny" },
  1: { description: "Mainly clear", icon: "partly-sunny" },
  2: { description: "Partly cloudy", icon: "partly-sunny" },
  3: { description: "Overcast", icon: "cloud" },
  45: { description: "Foggy", icon: "cloud" },
  48: { description: "Depositing rime fog", icon: "cloud" },
  51: { description: "Light drizzle", icon: "rainy" },
  53: { description: "Moderate drizzle", icon: "rainy" },
  55: { description: "Dense drizzle", icon: "rainy" },
  56: { description: "Light freezing drizzle", icon: "snow" },
  57: { description: "Dense freezing drizzle", icon: "snow" },
  61: { description: "Slight rain", icon: "rainy" },
  63: { description: "Moderate rain", icon: "rainy" },
  65: { description: "Heavy rain", icon: "thunderstorm" },
  66: { description: "Light freezing rain", icon: "snow" },
  67: { description: "Heavy freezing rain", icon: "snow" },
  71: { description: "Slight snow fall", icon: "snow" },
  73: { description: "Moderate snow fall", icon: "snow" },
  75: { description: "Heavy snow fall", icon: "snow" },
  77: { description: "Snow grains", icon: "snow" },
  80: { description: "Slight rain showers", icon: "rainy" },
  81: { description: "Moderate rain showers", icon: "rainy" },
  82: { description: "Violent rain showers", icon: "thunderstorm" },
  85: { description: "Slight snow showers", icon: "snow" },
  86: { description: "Heavy snow showers", icon: "snow" },
  95: { description: "Thunderstorm", icon: "thunderstorm" },
  96: { description: "Thunderstorm with slight hail", icon: "thunderstorm" },
  99: { description: "Thunderstorm with heavy hail", icon: "thunderstorm" },
};

export function getWeatherInfo(code: number) {
  return weatherCodeMap[code] || { description: "Unknown", icon: "help" };
}
