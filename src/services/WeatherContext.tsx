import React, { createContext, useContext, useState, useCallback } from "react";
import { WeatherData, DailyForecast } from "../types/weather";

interface WeatherContextType {
  current: WeatherData | null;
  daily: DailyForecast[];
  locationName: string;
  loading: boolean;
  error: string | null;
  setWeather: (
    current: WeatherData,
    daily: DailyForecast[],
    name: string
  ) => void;
  setLoading: (v: boolean) => void;
  setError: (e: string | null) => void;
}

const WeatherContext = createContext<WeatherContextType>({
  current: null,
  daily: [],
  locationName: "",
  loading: false,
  error: null,
  setWeather: () => {},
  setLoading: () => {},
  setError: () => {},
});

export function WeatherProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = useState<WeatherData | null>(null);
  const [daily, setDaily] = useState<DailyForecast[]>([]);
  const [locationName, setLocationName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setWeather = useCallback(
    (c: WeatherData, d: DailyForecast[], name: string) => {
      setCurrent(c);
      setDaily(d);
      setLocationName(name);
      setError(null);
    },
    []
  );

  return (
    <WeatherContext.Provider
      value={{
        current,
        daily,
        locationName,
        loading,
        error,
        setWeather,
        setLoading,
        setError,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  return useContext(WeatherContext);
}
