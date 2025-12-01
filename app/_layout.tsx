import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";

function Header() {
  const router = useRouter();
  const segments = useSegments();
  const active = segments[segments.length - 1] || "";

  return (
    <View style={styles.header}>
      <Pressable
        onPress={() => router.push("/List")}
        style={[
          styles.tab,
          active.toLowerCase() === "list" && styles.tabActive,
        ]}
      >
        <Text
          style={[
            styles.tabText,
            active.toLowerCase() === "list" && styles.tabTextActive,
          ]}
        >
          List
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/Map")}
        style={[styles.tab, active.toLowerCase() === "map" && styles.tabActive]}
      >
        <Text
          style={[
            styles.tabText,
            active.toLowerCase() === "map" && styles.tabTextActive,
          ]}
        >
          Map
        </Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  return <Stack screenOptions={{ headerTitle: () => <Header /> }} />;
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  tab: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: "#007AFF",
  },
  tabText: {
    color: "#007AFF",
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#fff",
  },
});
