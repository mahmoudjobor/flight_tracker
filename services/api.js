const OPENSKY_BASE = "https://opensky-network.org/api";

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}

export async function getLiveFlights(bbox = null) {
  let url = `${OPENSKY_BASE}/states/all`;

  if (bbox) {
    url += `?lamin=${bbox.lamin}&lomin=${bbox.lomin}&lamax=${bbox.lamax}&lomax=${bbox.lomax}`;
  }

  const data = await fetchJson(url);

  return (data.states || [])
    .filter(
      (state) => state[5] !== null && state[6] !== null && state[1] !== null
    )
    .map((state, index) => ({
      icao24: state[0],
      callsign: state[1]?.trim() || null,
      originCountry: state[2],
      timePosition: state[3],
      lastContact: state[4],
      longitude: state[5],
      latitude: state[6],
      baroAltitude: state[7],
      onGround: state[8],
      velocity: state[9],
      trueTrack: state[10],
      verticalRate: state[11],
      sensors: state[12],
      geoAltitude: state[13],
      squawk: state[14],
      spi: state[15],
      positionSource: state[16],

      flight: {
        number: state[1]?.trim() || null,
        iata: state[1]?.trim() || null,
        icao: state[1]?.trim() || null,
        callsign: state[1]?.trim() || null,
      },
      live: {
        latitude: state[6],
        longitude: state[5],
        altitude: state[7] ? Math.round(state[7] * 3.28084) : null,
        direction: state[10] || 0,
        speed: state[9] ? Math.round(state[9] * 2.23694) : null,
        verticalRate: state[11],
        is_ground: state[8],
        updated: state[4] ? new Date(state[4] * 1000) : null,
      },
      flight_status: state[8] ? "landed" : "active",
      airline: {
        name: "Various Airlines",
        iata: null,
        icao: null,
      },
      aircraft: {
        registration: state[0],
        icao24: state[0],
      },
      departure: {
        airport: "Unknown",
        country: state[2] || "Unknown",
      },
      arrival: {
        airport: "Unknown",
      },
    }));
}

export async function getFlightsInRegion(bounds) {
  return getLiveFlights(bounds);
}

// export async function getAllFlights(params = {}, apiKey) {
//   if (!apiKey) throw new Error("AviationStack API key required (pass apiKey)");
//   const url = new URL("http://api.aviationstack.com/v1/flights");
//   url.searchParams.set("access_key", apiKey);
//   Object.entries(params).forEach(([k, v]) => {
//     if (v != null) url.searchParams.set(k, String(v));
//   });

//   const res = await fetch(url.toString());
//   if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
//   const json = await res.json();
//   return json.data || [];
// }
