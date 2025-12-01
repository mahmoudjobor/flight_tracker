import { useState, useEffect } from "react";
import { getLiveFlights } from "../services/api";

// export default function useFlights(begin, end, creds) {
//   const [flights, setFlights] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     let isMounted = true;
//     setLoading(true);
//     setError(null);

//     const endTime = end || Math.floor(Date.now() / 1000);
//     const beginTime = begin || endTime - 3600; // last hour

//     if (!creds || !creds.username || !creds.password) {
//       if (isMounted) {
//         setError(
//           new Error(
//             "Missing OpenSky credentials. Pass creds to useFlights(begin,end,creds)."
//           )
//         );
//         setFlights([]);
//         setLoading(false);
//       }
//       return () => {
//         isMounted = false;
//       };
//     }

//     getFlightsAll(beginTime, endTime, creds)
//       .then((data) => {
//         if (!isMounted) return;
//         setFlights(Array.isArray(data) ? data : data || []);
//         setLoading(false);
//       })
//       .catch((err) => {
//         if (!isMounted) return;
//         setError(err);
//         setLoading(false);
//       });

//     return () => {
//       isMounted = false;
//     };
//   }, [begin, end, creds]);

//   return { flights, loading, error };
// }

export default function useFlights(opts = {}) {
  const { bounds = null, limit = 50 } = opts;
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getLiveFlights(bounds);
        if (!mounted) return;

        const limitedData = Array.isArray(data) ? data.slice(0, limit) : [];
        setFlights(limitedData);
      } catch (e) {
        if (!mounted) return;
        setError(e);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();

    const interval = setInterval(load, 600000);

    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, [JSON.stringify(bounds), limit]);

  return { flights, loading, error };
}
