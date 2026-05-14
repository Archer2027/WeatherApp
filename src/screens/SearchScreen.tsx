import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { searchLocations, fetchWeather } from "../services/weatherApi";
import { useWeather } from "../services/WeatherContext";
import type { LocationResult } from "../types/weather";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

export default function SearchScreen({ navigation }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LocationResult[]>([]);
  const [searching, setSearching] = useState(false);
  const { setWeather, setLoading } = useWeather();

  const handleSearch = async (text: string) => {
    setQuery(text);
    if (text.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const locations = await searchLocations(text);
      setResults(locations);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectLocation = async (location: LocationResult) => {
    setLoading(true);
    try {
      const data = await fetchWeather(location.latitude, location.longitude);
      const name = location.state
        ? `${location.name}, ${location.state}`
        : `${location.name}, ${location.country}`;
      setWeather(data.current, data.daily, name);
      navigation.goBack();
    } catch {
      // Error handled by context
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#607D8B" />
        <TextInput
          style={styles.input}
          placeholder="Search city..."
          placeholderTextColor="#607D8B"
          value={query}
          onChangeText={handleSearch}
          autoFocus
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => { setQuery(""); setResults([]); }}>
            <Ionicons name="close-circle" size={20} color="#607D8B" />
          </TouchableOpacity>
        )}
      </View>

      {/* Results */}
      {searching && (
        <ActivityIndicator
          size="small"
          color="#64B5F6"
          style={{ marginTop: 20 }}
        />
      )}

      <FlatList
        data={results}
        keyExtractor={(item, i) => `${item.latitude}-${item.longitude}-${i}`}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.resultItem}
            onPress={() => selectLocation(item)}
          >
            <View>
              <Text style={styles.cityName}>{item.name}</Text>
              <Text style={styles.cityDetail}>
                {item.state ? `${item.state}, ` : ""}
                {item.country}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#607D8B" />
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          !searching && query.length >= 2 ? (
            <View style={styles.noResults}>
              <Ionicons name="search-outline" size={40} color="#37474F" />
              <Text style={styles.noResultsText}>No cities found</Text>
            </View>
          ) : null
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0D1117",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 60,
    paddingHorizontal: 14,
    height: 48,
    backgroundColor: "#161B22",
    borderRadius: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  resultItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#161B22",
  },
  cityName: {
    fontSize: 17,
    fontWeight: "600",
    color: "#fff",
  },
  cityDetail: {
    fontSize: 13,
    color: "#607D8B",
    marginTop: 2,
  },
  noResults: {
    alignItems: "center",
    marginTop: 60,
  },
  noResultsText: {
    color: "#607D8B",
    fontSize: 15,
    marginTop: 12,
  },
});
