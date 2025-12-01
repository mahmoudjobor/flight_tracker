import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function FlightItem({ flight, onPress }) {
    const callsign = flight.callsign || flight.flight?.iata || flight.flight?.icao || flight.icao24?.substr(0, 6) || "Unknown";
    const departure = flight.departure?.airport || flight.departure?.country || flight.originCountry || "Unknown Origin";
    const arrival = flight.arrival?.airport || flight.arrival?.country || "Unknown Destination";
    const altitude = flight.live?.altitude ||
        (flight.baroAltitude ? Math.round(flight.baroAltitude * 3.28084) : null) ||
        (flight.geoAltitude ? Math.round(flight.geoAltitude * 3.28084) : null);
    const speed = flight.live?.speed ||
        (flight.velocity ? Math.round(flight.velocity * 2.237) : null);
    const coordinates = (flight.live?.latitude || flight.latitude) && (flight.live?.longitude || flight.longitude);

    return (
        <Pressable style={styles.container} onPress={() => onPress(flight)}>
            <View style={styles.header}>
                <Text style={styles.callsign}>{callsign}</Text>
                <View style={styles.statusContainer}>
                    {flight.onGround ?
                        <Text style={[styles.status, { backgroundColor: "#4CAF50" }]}>🛬 Landed</Text> :
                        <Text style={[styles.status, { backgroundColor: "#2196F3" }]}>✈️ Flying</Text>
                    }
                </View>
            </View>

            <Text style={styles.route}>
                {departure} → {arrival}
            </Text>

            <View style={styles.liveDataContainer}>
                {coordinates && (
                    <Text style={styles.coordinates}>
                        📍 {flight.live?.latitude || flight.latitude?.toFixed(4)}, {flight.live?.longitude || flight.longitude?.toFixed(4)}
                    </Text>
                )}
            </View>

            <View style={styles.row}>
                <Text style={styles.meta}>
                    {altitude ? `🛩️ ${altitude.toLocaleString()} ft` : "🛩️ Alt: —"}
                </Text>
                <Text style={styles.meta}>
                    {speed ? `🚀 ${speed} mph` : "🚀 Speed: —"}
                </Text>
            </View>

            <View style={styles.row}>
                <Text style={styles.meta}>Country: {flight.originCountry || "Unknown"}</Text>
                <Text style={[styles.meta, { color: coordinates ? "#4CAF50" : "#FF5722" }]}>
                    {coordinates ? "🔴 LIVE" : "❌ No GPS"}
                </Text>
            </View>

            {coordinates && (
                <View style={styles.mapButtonContainer}>
                    <Text style={styles.mapButtonText}>ℹ️ Tap to view details</Text>
                </View>
            )}
        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 12,
        borderBottomWidth: 1,
        borderColor: "#e0e0e0",
        backgroundColor: "#fff",
        marginBottom: 1
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 6
    },
    callsign: {
        fontWeight: "700",
        fontSize: 16,
        color: "#1976D2",
        flex: 1
    },
    statusContainer: {
        alignItems: "flex-end"
    },
    status: {
        color: "#fff",
        fontSize: 10,
        fontWeight: "600",
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: "hidden"
    },
    airline: {
        color: "#666",
        fontSize: 12
    },
    route: {
        marginTop: 2,
        color: "#007AFF",
        fontSize: 14,
        fontWeight: "500"
    },
    liveDataContainer: {
        marginTop: 4,
        marginBottom: 4
    },
    coordinates: {
        fontSize: 11,
        color: "#4CAF50",
        fontWeight: "500"
    },
    row: {
        marginTop: 4,
        flexDirection: "row",
        justifyContent: "space-between"
    },
    meta: {
        color: "#666",
        fontSize: 12,
        fontWeight: "500"
    },
    mapButtonContainer: {
        marginTop: 8,
        backgroundColor: "#e3f2fd",
        padding: 6,
        borderRadius: 4,
        alignItems: "center"
    },
    mapButtonText: {
        color: "#1976D2",
        fontSize: 11,
        fontWeight: "600"
    },
});