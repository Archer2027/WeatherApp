import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useWeather } from "../services/WeatherContext";
import { fetchWeather } from "../services/weatherApi";
import WeatherIcon from "../components/WeatherIcon";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

export default function HomeScreen({ navigation }: Props) {
  const {
    current,
    daily,
    locationName,
    loading,
    error,
    setWeather,
    setLoading,
    setError,
  } = useWeather();

  const loadWeatherByCoords = async (lat: number, lon: number) => {
    setLoading(true);
    try {
      const data = await fetchWeather(lat, lon);
      // Use coordinates as location name if we don't have a name
      const name = `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`;
      setWeather(data.current, data.daily, name);
    } catch (e: any) {
      setError(e.message || "Failed to fetch weather");
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    setError(null);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setError("Location permission denied");
      return;
    }
    const loc = await Location.getCurrentPositionAsync({});
    loadWeatherByCoords(loc.coords.latitude, loc.coords.longitude);
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return "Today";
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (d.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.locationName}>{locationName || "Weather"}</Text>
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => navigation.navigate("Search")}
        >
          <Ionicons name="search" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={getCurrentLocation}
            tintColor="#64B5F6"
          />
        }
      >
        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="warning-outline" size={20} color="#EF5350" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {loading && !current && (
          <ActivityIndicator size="large" color="#64B5F6" style={{ marginTop: 60 }} />
        )}

        {current && (
          <>
            {/* Current Weather */}
            <View style={styles.currentCard}>
              <WeatherIcon iconName={current.iconName} size={80} />
              <Text style={styles.temperature}>
                {Math.round(current.temperature)}°
              </Text>
              <Text style={styles.description}>{current.weatherDescription}</Text>
              <Text style={styles.feelsLike}>
                Feels like {Math.round(current.feelsLike)}°
              </Text>

              {/* Details row */}
              <View style={styles.detailsRow}>
                <View style={styles.detailItem}>
                  <Ionicons name="water-outline" size={20} color="#64B5F6" />
                  <Text style={styles.detailValue}>{current.humidity}%</Text>
                  <Text style={styles.detailLabel}>Humidity</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="speedometer-outline" size={20} color="#64B5F6" />
                  <Text style={styles.detailValue}>{current.windSpeed}</Text>
                  <Text style={styles.detailLabel}>km/h wind</Text>
                </View>
              </View>
            </View>

            {/* 7-Day Forecast */}
            <Text style={styles.sectionTitle}>7-Day Forecast</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.forecastScroll}
              contentContainerStyle={styles.forecastContent}
            >
              {daily.map((day, i) => (
                <View key={i} style={styles.forecastCard}>
                  <Text style={styles.forecastDate}>{formatDate(day.date)}</Text>
                  <WeatherIcon iconName={day.iconName} size={36} />
                  <Text style={styles.forecastHigh}>
                    {Math.round(day.maxTemp)}°
                  </Text>
                  <Text style={styles.forecastLow}>
                    {Math.round(day.minTemp)}°
                  </Text>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        {!loading && !current && !error && (
          <View style={styles.emptyState}>
            <Ionicons name="cloud-outline" size={64} color="#37474F" />
            <Text style={styles.emptyText}>
              Pull down to fetch weather{'\n'}for your current location
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D1117",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 12,
  },
  locationName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
  },
  searchButton: {
    padding: 8,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 12,
    padding: 12,
    backgroundColor: "rgba(239,83,80,0.15)",
    borderRadius: 12,
    gap: 8,
  },
  errorText: {
    color: "#EF5350",
    fontSize: 14,
    flex: 1,
  },
  currentCard: {
    alignItems: "center",
    marginTop: 20,
    marginHorizontal: 20,
    padding: 28,
    backgroundColor: "#161B22",
    borderRadius: 20,
  },
  temperature: {
    fontSize: 72,
    fontWeight: "200",
    color: "#fff",
    marginTop: 4,
  },
  description: {
    fontSize: 18,
    color: "#B0BEC5",
    marginTop: 4,
  },
  feelsLike: {
    fontSize: 14,
    color: "#607D8B",
    marginTop: 4,
  },
  detailsRow: {
    flexDirection: "row",
    marginTop: 24,
    gap: 40,
  },
  detailItem: {
    alignItems: "center",
    gap: 4,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
  },
  detailLabel: {
    fontSize: 12,
    color: "#607D8B",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    marginTop: 32,
    marginBottom: 12,
    paddingHorizontal: 20,
  },
  forecastScroll: {
    maxHeight: 180,
  },
  forecastContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  forecastCard: {
    alignItems: "center",
    backgroundColor: "#161B22",
    borderRadius: 14,
    padding: 14,
    width: 90,
  },
  forecastDate: {
    fontSize: 12,
    fontWeight: "600",
    color: "#B0BEC5",
    marginBottom: 6,
  },
  forecastHigh: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
    marginTop: 4,
  },
  forecastLow: {
    fontSize: 13,
    color: "#607D8B",
    marginTop: 2,
  },
  emptyState: {
    alignItems: "center",
    marginTop: 100,
  },
  emptyText: {
    color: "#607D8B",
    fontSize: 15,
    textAlign: "center",
    marginTop: 16,
    lineHeight: 22,
  },
});
