import { View, Text, Pressable } from "react-native";

let Marker = null;

export default function PlaneMarker({ flight, onPress, isHighlighted = false }) {
    const lat = flight.live?.latitude || flight.latitude;
    const lon = flight.live?.longitude || flight.longitude;
    const dir = flight.live?.direction || flight.trueTrack || 0;
    const alt = flight.live?.altitude || flight.baroAltitude;

    const getPlaneStyle = () => {
        return {
            fontSize: isHighlighted ? 45 : 35,
            transform: [{ rotate: `${dir}deg` }],
            color: isHighlighted ? '#FF5722' : '#2196F3',
            textShadowColor: '#000',
            textShadowOffset: { width: 1, height: 1 },
            textShadowRadius: 2
        };
    };

    if (Marker) {
        return (
            <Marker
                coordinate={{ latitude: lat, longitude: lon, altitude: alt }}
                rotation={dir}
                anchor={{ x: 0.5, y: 0.5 }}
                onPress={() => onPress(flight)}
            >
                <View style={{ alignItems: "center" }}>
                    <Text style={getPlaneStyle()}>

                    </Text>
                    <View style={{
                        backgroundColor: isHighlighted ? "#FF5722" : "rgba(33, 150, 243, 0.9)",
                        paddingHorizontal: 6,
                        paddingVertical: 2,
                        borderRadius: 8,
                        marginTop: 2
                    }}>
                        <Text style={{
                            fontSize: isHighlighted ? 12 : 10,
                            fontWeight: "700",
                            color: "#fff"
                        }}>
                            {flight.callsign || flight.flight?.iata || flight.icao24?.substr(0, 6)}
                        </Text>
                        {isHighlighted && alt && (
                            <Text style={{ fontSize: 9, color: "#fff", textAlign: "center" }}>
                                {Math.round(alt * 3.28084).toLocaleString()}ft
                            </Text>
                        )}
                    </View>
                </View>
            </Marker>
        );
    }

    return (
        <Pressable onPress={() => onPress(flight)} style={{ padding: 8, margin: 2 }}>
            <View style={{
                alignItems: "center",
                backgroundColor: isHighlighted ? "rgba(255, 87, 34, 0.2)" : "rgba(33, 150, 243, 0.1)",
                borderRadius: 8,
                padding: 8,
                borderWidth: isHighlighted ? 2 : 0,
                borderColor: isHighlighted ? "#FF5722" : "transparent"
            }}>
                <Text style={{
                    fontSize: isHighlighted ? 32 : 24,
                    transform: [{ rotate: `${dir}deg` }],
                    color: isHighlighted ? '#FF5722' : '#2196F3',
                    textShadowColor: '#000',
                    textShadowOffset: { width: 1, height: 1 },
                    textShadowRadius: 2
                }}>
                    ✈️
                </Text>
                <Text style={{
                    fontSize: isHighlighted ? 12 : 10,
                    fontWeight: "700",
                    color: isHighlighted ? "#FF5722" : "#1976D2",
                    marginTop: 2
                }}>
                    {flight.callsign || flight.flight?.iata || flight.icao24?.substr(0, 6)}
                </Text>
            </View>
        </Pressable>
    );
}
