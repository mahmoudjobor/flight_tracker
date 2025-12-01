import React from "react";
import { View, FlatList, ActivityIndicator, Text } from "react-native";
import { useRouter } from "expo-router";
import useFlights from "../hooks/useFlight";
import FlightItem from "../components/FlightItem";

export default function ListScreen() {
    const router = useRouter();

    const bounds = {
        lamin: 35,
        lomin: -130,
        lamax: 70,
        lomax: 40
    };

    const { flights, loading, error } = useFlights({ bounds, limit: 50 });

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
                <ActivityIndicator size="large" color="#2196F3" />
                <Text style={{ marginTop: 10, color: "#666", textAlign: "center" }}>Loading live flights...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
                <Text style={{ color: "#ff0000", textAlign: "center", fontSize: 16 }}>Error loading flights:</Text>
                <Text style={{ color: "#666", textAlign: "center", marginTop: 5 }}>{String(error)}</Text>
            </View>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <View style={{ backgroundColor: "#f0f8ff", padding: 12, borderBottomWidth: 1, borderBottomColor: "#e0e0e0" }}>
                <Text style={{ fontSize: 16, fontWeight: "700", color: "#1976D2", textAlign: "center" }}>
                    🔴 Live Flights ({flights.length})
                </Text>
                <Text style={{ fontSize: 12, color: "#666", textAlign: "center", marginTop: 2 }}>
                    Real-time data • Updates every 10 minutes
                </Text>
            </View>
            <FlatList
                data={flights}
                keyExtractor={(item) => item.icao24 || item.callsign || String(Math.random())}
                renderItem={({ item }) => (
                    <FlightItem
                        flight={item}
                        onPress={() => {
                            router.push({
                                pathname: "/Detail",
                                params: { flight: JSON.stringify(item) }
                            });
                        }}
                    />
                )}
                refreshing={loading}
                showsVerticalScrollIndicator={true}
            />
        </View>
    );
}