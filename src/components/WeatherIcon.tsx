import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const iconMap: Record<string, string> = {
  sunny: "sunny-outline",
  "partly-sunny": "partly-sunny-outline",
  cloud: "cloud-outline",
  rainy: "rainy-outline",
  thunderstorm: "thunderstorm-outline",
  snow: "snow-outline",
};

const colorMap: Record<string, string> = {
  sunny: "#FFB300",
  "partly-sunny": "#FFB300",
  cloud: "#90A4AE",
  rainy: "#42A5F5",
  thunderstorm: "#5C6BC0",
  snow: "#B3E5FC",
};

interface Props {
  iconName: string;
  size?: number;
  label?: string;
  temp?: string;
}

export default function WeatherIcon({ iconName, size = 48, label, temp }: Props) {
  const ionName = iconMap[iconName] || "help-outline";
  const color = colorMap[iconName] || "#90A4AE";

  return (
    <View style={styles.container}>
      <Ionicons name={ionName as any} size={size} color={color} />
      {temp && <Text style={[styles.temp, { fontSize: size * 0.38 }]}>{temp}</Text>}
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  temp: {
    fontWeight: "700",
    color: "#fff",
    marginTop: 4,
  },
  label: {
    fontSize: 11,
    color: "#90A4AE",
    marginTop: 2,
  },
});
