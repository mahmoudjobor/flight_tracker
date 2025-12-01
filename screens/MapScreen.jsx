import React, { useState, useRef } from "react";
import { View, ActivityIndicator, StyleSheet, Platform, Text, ScrollView, Pressable } from "react-native";
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from "expo-router";
import useFlights from "../hooks/useFlight";
import PlaneMarker from "../components/PlaneMarker";

let MapView = null;

export default function MapScreen() {
    const router = useRouter();
    const { selectedFlight, centerLat, centerLon } = useLocalSearchParams();
    const mapRef = useRef(null);
    const [mapCenter, setMapCenter] = useState(null);

    const bounds = {
        lamin: 35,
        lomin: -130,
        lamax: 70,
        lomax: 40
    };

    const { flights, loading, error } = useFlights({ bounds, limit: 50 });

    let highlightedFlight = null;
    if (selectedFlight) {
        try {
            highlightedFlight = JSON.parse(selectedFlight);
        } catch (e) {
            console.log('Error parsing selected flight:', e);
        }
    }

    if (loading) {
        return (
            <View style={styles.loader}>
                <ActivityIndicator size="large" />
                <Text style={{ marginTop: 10, color: "#666" }}>Loading live flights...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.loader}>
                <Text style={{ color: "#ff0000", textAlign: "center", padding: 20 }}>
                    Error loading flights: {error.message}
                </Text>
            </View>
        );
    }

    if (!MapView) {
        const lat = (centerLat && !isNaN(parseFloat(centerLat))) ? parseFloat(centerLat) : (bounds.lamin + bounds.lamax) / 2;
        const lon = (centerLon && !isNaN(parseFloat(centerLon))) ? parseFloat(centerLon) : (bounds.lomin + bounds.lomax) / 2;

        const visibleFlights = flights.filter(f => f.live?.latitude && f.live?.longitude).slice(0, 10);
        let markersParam = '';

        if (visibleFlights.length > 0) {
            if (mapCenter?.lat && mapCenter?.lon) {
                markersParam = `&marker=${mapCenter.lat}%2C${mapCenter.lon}`;
            } else {
                const markerList = visibleFlights.map(f => `${f.live.latitude}%2C${f.live.longitude}`).join('%7C');
                markersParam = visibleFlights.length === 1 ? `&marker=${markerList}` : `&markers=${markerList}`;
            }
        } else {
            markersParam = `&marker=${lat}%2C${lon}`;
        }

        const osmUrl = mapCenter?.url || `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 5}%2C${lat - 5}%2C${lon + 5}%2C${lat + 5}&layer=mapnik${markersParam}`;

        return (
            <View style={{ flex: 1 }}>
                <View style={{ height: Platform.OS === "web" ? 360 : 300, position: 'relative' }}>
                    {Platform.OS === "web" ? (
                        <iframe
                            key={mapCenter?.url || 'default'}
                            title="map"
                            src={osmUrl}
                            style={{ width: "100%", height: "100%" }}
                        />
                    ) : (
                        <WebView
                            key={mapCenter?.url || 'default'}
                            source={{ uri: osmUrl }}
                            style={{ flex: 1 }}
                            javaScriptEnabled={true}
                            domStorageEnabled={true}
                        />
                    )}
                </View>

                {/* Flight markers grid below the map */}
                <View style={{ backgroundColor: "#f0f8ff", padding: 8, borderBottomWidth: 1, borderBottomColor: "#e0e0e0" }}>
                    <Text style={{ fontSize: 14, fontWeight: "700", color: "#1976D2", textAlign: "center" }}>
                        ✈️ Aircraft on Map ({flights.filter(f => f.live?.latitude && f.live?.longitude).length})
                    </Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                        {flights.filter(f => f.live?.latitude && f.live?.longitude).map((flight, idx) => {
                            const isSelected = highlightedFlight &&
                                (flight.icao24 === highlightedFlight.icao24 ||
                                    flight.callsign === highlightedFlight.callsign);

                            return (
                                <View key={flight.icao24 || idx} style={{ marginRight: 8 }}>
                                    <PlaneMarker
                                        flight={flight}
                                        isHighlighted={isSelected}
                                        onPress={(f) => router.push({
                                            pathname: "/Detail",
                                            params: { flight: JSON.stringify(f) }
                                        })}
                                    />
                                </View>
                            );
                        })}
                    </ScrollView>
                </View>

                <ScrollView contentContainerStyle={{ padding: 12 }}>
                    <Text style={{ fontWeight: "700", marginBottom: 8, fontSize: 16 }}>
                        Live Flights ({flights.length}) 🔴 REAL-TIME
                    </Text>
                    {highlightedFlight && (
                        <View style={{
                            backgroundColor: "#fff3e0",
                            padding: 8,
                            borderRadius: 6,
                            marginBottom: 12,
                            borderLeftWidth: 4,
                            borderLeftColor: "#FF5722"
                        }}>
                            <Text style={{ fontSize: 14, fontWeight: "700", color: "#FF5722" }}>
                                📍 Selected Flight: {highlightedFlight.callsign || 'Unknown'}
                            </Text>
                            <Text style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                                Highlighted on map above
                            </Text>
                        </View>
                    )}
                    {flights.map((flight, idx) => {
                        const lat = flight.live?.latitude;
                        const lon = flight.live?.longitude;
                        const alt = flight.live?.altitude;
                        const speed = flight.live?.speed;
                        const label = flight.callsign || flight.flight?.iata || `Aircraft ${idx + 1}`;
                        const isSelected = highlightedFlight &&
                            (flight.icao24 === highlightedFlight.icao24 ||
                                flight.callsign === highlightedFlight.callsign);

                        return (
                            <View key={flight.icao24 || idx} style={{
                                marginBottom: 10,
                                backgroundColor: isSelected ? "#fff3e0" : "#fff",
                                padding: 12,
                                borderRadius: 8,
                                elevation: 2,
                                shadowColor: "#000",
                                shadowOffset: { width: 0, height: 1 },
                                shadowOpacity: 0.2,
                                shadowRadius: 2,
                                borderWidth: isSelected ? 2 : 0,
                                borderColor: isSelected ? "#FF5722" : "transparent"
                            }}>
                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                    <Text style={{ fontWeight: "700", fontSize: 16, color: isSelected ? "#FF5722" : "#2196F3", flex: 1 }}>{label}</Text>
                                    {isSelected && <Text style={{ fontSize: 12, color: "#FF5722", fontWeight: "600" }}>📍 SELECTED</Text>}
                                </View>
                                <Text style={{ color: "#666", fontSize: 12, marginBottom: 4 }}>
                                    {flight.originCountry} • Status: {flight.flight_status}
                                    {flight.live?.is_ground ? " 🛬 On Ground" : " ✈️ Flying"}
                                </Text>

                                {lat && lon && (
                                    <View style={{ backgroundColor: "#f0f8ff", padding: 6, borderRadius: 4, marginBottom: 6 }}>
                                        <Text style={{ fontSize: 12, fontWeight: "600", color: "#1976D2" }}>
                                            📍 Coordinates: {lat.toFixed(4)}, {lon.toFixed(4)}
                                        </Text>
                                        {alt && (
                                            <Text style={{ fontSize: 12, color: "#666" }}>
                                                ✈️ Altitude: {alt.toLocaleString()} ft
                                            </Text>
                                        )}
                                        {speed && (
                                            <Text style={{ fontSize: 12, color: "#666" }}>
                                                🚀 Speed: {Math.round(speed)} mph
                                            </Text>
                                        )}
                                        <Text style={{ fontSize: 11, color: "#888" }}>
                                            🕒 Last Update: {flight.live?.updated ?
                                                new Date(flight.live.updated).toLocaleTimeString() :
                                                'Unknown'
                                            }
                                        </Text>
                                    </View>
                                )}

                                {lat && lon ? (
                                    <Pressable onPress={() => {
                                        // Update map URL to center on this flight
                                        const newOsmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 2}%2C${lat - 2}%2C${lon + 2}%2C${lat + 2}&layer=mapnik&marker=${lat}%2C${lon}`;
                                        setMapCenter({ lat, lon, url: newOsmUrl });
                                    }}>
                                        <Text style={{ color: "#007AFF", fontSize: 12, fontWeight: "600" }}>
                                            🎯 Focus on this flight
                                        </Text>
                                    </Pressable>
                                ) : (
                                    <Text style={{ color: "#ff5252", fontSize: 12 }}>❌ No coordinates available</Text>
                                )}
                            </View>
                        );
                    })}
                </ScrollView>
            </View>
        );
    }

    const flightsWithCoords = flights.filter(f => f.live?.latitude && f.live?.longitude);
    let mapCenterLat, mapCenterLon, zoomLevel = 15;

    if (centerLat && centerLon && !isNaN(parseFloat(centerLat)) && !isNaN(parseFloat(centerLon))) {
        mapCenterLat = parseFloat(centerLat);
        mapCenterLon = parseFloat(centerLon);
        zoomLevel = 5;
    } else if (flightsWithCoords.length > 0) {
        mapCenterLat = flightsWithCoords.reduce((sum, f) => sum + f.live.latitude, 0) / flightsWithCoords.length;
        mapCenterLon = flightsWithCoords.reduce((sum, f) => sum + f.live.longitude, 0) / flightsWithCoords.length;
    } else {
        mapCenterLat = (bounds.lamin + bounds.lamax) / 2;
        mapCenterLon = (bounds.lomin + bounds.lomax) / 2;
    }

    return (
        <MapView
            ref={mapRef}
            style={styles.map}
            initialRegion={{
                latitude: mapCenterLat,
                longitude: mapCenterLon,
                latitudeDelta: zoomLevel,
                longitudeDelta: zoomLevel,
            }}
        >
            {flightsWithCoords.map((flight, idx) => {
                const isSelected = highlightedFlight &&
                    (flight.icao24 === highlightedFlight.icao24 ||
                        flight.callsign === highlightedFlight.callsign);
                return (
                    <PlaneMarker
                        key={flight.icao24 || flight.callsign || idx}
                        flight={flight}
                        isHighlighted={isSelected}
                        onPress={(f) =>
                            router.push({
                                pathname: "/Detail",
                                params: { flight: JSON.stringify(f) }
                            })
                        }
                    />
                );
            })}
        </MapView>
    );
}

const styles = StyleSheet.create({
    map: {
        flex: 1,
    },
    loader: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
});
