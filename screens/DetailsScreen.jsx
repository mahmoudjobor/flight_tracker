import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function DetailsScreen({ route }) {
    const params = useLocalSearchParams();
    let flightParam = route?.params?.flight ?? params?.flight ?? null;

    let flight = flightParam;
    if (flight && typeof flight === "string") {
        try {
            flight = JSON.parse(flight);
        } catch (e) {
        }
    }

    if (!flight || typeof flight !== "object") {
        return (
            <View style={styles.empty}>
                <Text style={styles.emptyText}>No flight data</Text>
            </View>
        );
    }

    const flightInfo = {
        number: flight.flight?.number || flight.callsign || "—",
        iata: flight.flight?.iata || flight.callsign || "—",
        icao: flight.flight?.icao || flight.callsign || "—",
        callsign: flight.callsign || "—",
        icao24: flight.icao24 || "—",
        status: flight.flight_status || "Unknown",
        date: flight.flight_date || new Date().toISOString().split('T')[0],
        codeshared: flight.flight?.codeshared || null
    };

    const airlineInfo = {
        name: flight.airline?.name || "—",
        iata: flight.airline?.iata || "—",
        icao: flight.airline?.icao || "—"
    };

    const aircraftInfo = {
        registration: flight.aircraft?.registration || flight.icao24 || "Not Available",
        iata: flight.aircraft?.iata || "Not Available",
        icao: flight.aircraft?.icao || "Not Available",
        icao24: flight.icao24 || "Not Available"
    };

    const liveInfo = flight.live || {
        latitude: flight.latitude,
        longitude: flight.longitude,
        altitude: flight.baroAltitude || flight.geoAltitude,
        speed: flight.velocity,
        direction: flight.trueTrack,
        verticalRate: flight.verticalRate,
        is_ground: flight.onGround,
        updated: flight.lastContact ? new Date(flight.lastContact * 1000) : null
    };

    const isOnGround = flight.flight_status === "landed" ||
        flight.flight_status === "scheduled" ||
        flight.onGround === true ||
        liveInfo?.is_ground === true ||
        (liveInfo?.altitude && liveInfo.altitude < 100);

    const groundStatus = isOnGround ? "🟢 On Ground" : "🔵 In Flight";
    const callsign = flight.callsign || flightInfo.iata || flightInfo.icao || flight.icao24?.substr(0, 6) || "Unknown";

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.title}>{callsign}</Text>

            {/* Ground Status Badge */}
            <View style={[styles.statusBadge, { backgroundColor: isOnGround ? "#4CAF50" : "#2196F3" }]}>
                <Text style={styles.statusText}>{groundStatus}</Text>
            </View>

            {/* Flight Status */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Flight Status</Text>

                <View style={styles.row}>
                    <Text style={styles.label}>Status</Text>
                    <Text style={[styles.value, {
                        color: flight.flight_status === "active" ? "#4CAF50" :
                            flight.flight_status === "landed" ? "#FF9800" :
                                flight.flight_status === "cancelled" ? "#F44336" : "#666"
                    }]}>
                        {flight.flight_status || "—"}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Flight Date</Text>
                    <Text style={styles.value}>{flight.flight_date || "—"}</Text>
                </View>
            </View>


            {/* Flight Information */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>✈️ Flight Information</Text>

                <View style={styles.row}>
                    <Text style={styles.label}>Flight Number</Text>
                    <Text style={styles.value}>{flightInfo.number}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>IATA Flight Code</Text>
                    <Text style={styles.value}>{flightInfo.iata}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>ICAO Flight Code</Text>
                    <Text style={styles.value}>{flightInfo.icao}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Callsign</Text>
                    <Text style={styles.value}>{flightInfo.callsign}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>ICAO24 Transponder</Text>
                    <Text style={styles.value}>{flightInfo.icao24}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Flight Date</Text>
                    <Text style={styles.value}>{flightInfo.date}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Flight Status</Text>
                    <Text style={[styles.value, {
                        color: flightInfo.status === 'scheduled' ? '#FF9800' :
                            flightInfo.status === 'active' ? '#4CAF50' :
                                flightInfo.status === 'landed' ? '#2196F3' : '#666',
                        fontWeight: 'bold'
                    }]}>
                        {flightInfo.status.toUpperCase()}
                    </Text>
                </View>

                {flightInfo.codeshared && (
                    <View style={styles.row}>
                        <Text style={styles.label}>Codeshared</Text>
                        <Text style={styles.value}>Yes</Text>
                    </View>
                )}
            </View>

            {/* Airline Information */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🏢 Airline Information</Text>

                <View style={styles.row}>
                    <Text style={styles.label}>Airline Name</Text>
                    <Text style={styles.value}>{airlineInfo.name}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>IATA Code</Text>
                    <Text style={styles.value}>{airlineInfo.iata}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>ICAO Code</Text>
                    <Text style={styles.value}>{airlineInfo.icao}</Text>
                </View>
            </View>

            {/* Aircraft Information */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🛩️ Aircraft Information</Text>

                <View style={styles.row}>
                    <Text style={styles.label}>ICAO24 Transponder</Text>
                    <Text style={styles.value}>{aircraftInfo.icao24}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>Origin Country</Text>
                    <Text style={styles.value}>{flight.originCountry || "Unknown"}</Text>
                </View>

                {flight.aircraft ? (
                    <>
                        <View style={styles.row}>
                            <Text style={styles.label}>Registration</Text>
                            <Text style={styles.value}>{aircraftInfo.registration}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>Aircraft Type</Text>
                            <Text style={styles.value}>{aircraftInfo.iata}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>ICAO Code</Text>
                            <Text style={styles.value}>{aircraftInfo.icao}</Text>
                        </View>
                    </>
                ) : (
                    <View style={styles.row}>
                        <Text style={[styles.value, { fontStyle: 'italic', color: '#888' }]}>
                            Detailed aircraft information not available
                        </Text>
                    </View>
                )}
            </View>

            {/* Live Tracking Data */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>🌍 Live Tracking</Text>

                {(liveInfo && (liveInfo.latitude || liveInfo.longitude)) ? (
                    <>
                        <View style={styles.row}>
                            <Text style={styles.label}>🔴 LIVE DATA AVAILABLE</Text>
                            <Text style={[styles.value, { color: "#4CAF50", fontWeight: "bold" }]}>✅ YES</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>Is On Ground</Text>
                            <Text style={[styles.value, {
                                color: liveInfo.is_ground ? "#4CAF50" : "#2196F3",
                                fontWeight: "bold"
                            }]}>
                                {liveInfo.is_ground ? "🟢 YES" : "🔵 NO (Flying)"}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>📍 Latitude</Text>
                            <Text style={styles.value}>{liveInfo.latitude?.toFixed(6) || "—"}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>📍 Longitude</Text>
                            <Text style={styles.value}>{liveInfo.longitude?.toFixed(6) || "—"}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>✈️ Altitude</Text>
                            <Text style={styles.value}>
                                {liveInfo.altitude ? `${Math.round(liveInfo.altitude * 3.28084).toLocaleString()} ft (${liveInfo.altitude} m)` : "—"}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>🚀 Ground Speed</Text>
                            <Text style={styles.value}>
                                {liveInfo.speed ? `${Math.round(liveInfo.speed * 2.237)} mph (${Math.round(liveInfo.speed)} m/s)` : "—"}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>📈 Vertical Rate</Text>
                            <Text style={[styles.value, {
                                color: liveInfo.verticalRate > 0 ? "#4CAF50" : liveInfo.verticalRate < 0 ? "#FF5722" : "#666"
                            }]}>
                                {liveInfo.verticalRate ?
                                    `${liveInfo.verticalRate > 0 ? '↗️ +' : '↘️ '}${Math.round(liveInfo.verticalRate * 196.85)} ft/min` :
                                    "—"}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>🧭 True Track</Text>
                            <Text style={styles.value}>{liveInfo.direction ? `${Math.round(liveInfo.direction)}°` : "—"}</Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>🕒 Last Position Update</Text>
                            <Text style={styles.value}>
                                {liveInfo.updated ? new Date(liveInfo.updated).toLocaleString() :
                                    flight.lastContact ? new Date(flight.lastContact * 1000).toLocaleString() : "—"}
                            </Text>
                        </View>

                        <View style={styles.row}>
                            <Text style={styles.label}>📶 Position Source</Text>
                            <Text style={styles.value}>{flight.positionSource === 0 ? "ADS-B" : flight.positionSource === 1 ? "ASTERIX" : flight.positionSource === 2 ? "MLAT" : "Unknown"}</Text>
                        </View>
                    </>
                ) : (
                    <View style={styles.row}>
                        <Text style={[styles.value, { fontStyle: 'italic', color: '#888' }]}>
                            📡 Real-time position data not available for this aircraft.
                        </Text>
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    content: {
        padding: 16,
        paddingBottom: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        marginBottom: 16,
        color: "#111",
        textAlign: "center",
    },
    statusBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 25,
        alignSelf: "center",
        marginBottom: 20,
    },
    statusText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "600",
    },
    section: {
        backgroundColor: "#fff",
        marginBottom: 16,
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 12,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#222",
        marginBottom: 12,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
        alignItems: "center",
    },
    label: {
        color: "#666",
        fontWeight: "600",
        fontSize: 14,
        flex: 1,
    },
    value: {
        color: "#111",
        fontSize: 14,
        textAlign: "right",
        flex: 1,
        fontWeight: "500",
    },
    country: {
        fontSize: 14,
        color: "#444",
        marginBottom: 4,
    },
    empty: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        backgroundColor: "#f5f5f5",
    },
    emptyText: {
        color: "#666",
        fontSize: 16,
    },
});