
import { NextRequest, NextResponse } from "next/server";

type Location = {
  name: string;
  lat: number;
  lon: number;
};

type MapPlace = {
  id: string;
  name: string;
  category: "Attraction" | "Hotel" | "Restaurant";
  lat: number;
  lon: number;
  address: string;
};

type NominatimResult = {
  display_name: string;
  lat: string;
  lon: string;
};

type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
};

const locationCache = new Map<string, Location>();

let lastGeocodingRequest = 0;
let geocodingQueue: Promise<unknown> = Promise.resolve();

const OVERPASS_SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function geocodeLocation(query: string): Promise<Location> {
  const key = query.trim().toLowerCase();

  const cached = locationCache.get(key);
  if (cached) return cached;

  const task = geocodingQueue.then(async () => {
    const remaining = 1100 - (Date.now() - lastGeocodingRequest);

    if (remaining > 0) {
      await wait(remaining);
    }

    const url = new URL("https://nominatim.openstreetmap.org/search");

    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "VoyageAI-StudentTravelPlanner/1.0 (travel planning app)",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    lastGeocodingRequest = Date.now();

    if (!response.ok) {
      throw new Error(
        "Location search service is temporarily unavailable."
      );
    }

    const results = (await response.json()) as NominatimResult[];

    if (!results.length) {
      throw new Error(`Could not find the location: ${query}`);
    }

    const location: Location = {
      name: results[0].display_name,
      lat: Number(results[0].lat),
      lon: Number(results[0].lon),
    };

    locationCache.set(key, location);

    return location;
  });

  geocodingQueue = task.then(
    () => undefined,
    () => undefined
  );

  return task;
}

function getPlaceCategory(
  tags: Record<string, string>
): MapPlace["category"] | null {
  const tourism = tags.tourism || "";
  const amenity = tags.amenity || "";
  const historic = tags.historic || "";

  if (
    [
      "hotel",
      "hostel",
      "guest_house",
      "motel",
      "apartment",
    ].includes(tourism)
  ) {
    return "Hotel";
  }

  if (
    ["restaurant", "fast_food", "cafe"].includes(amenity)
  ) {
    return "Restaurant";
  }

  if (
    [
      "attraction",
      "museum",
      "viewpoint",
      "zoo",
      "theme_park",
      "gallery",
    ].includes(tourism) ||
    [
      "castle",
      "monument",
      "archaeological_site",
    ].includes(historic) ||
    tags.natural === "beach" ||
    tags.leisure === "park"
  ) {
    return "Attraction";
  }

  return null;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const earthRadius = 6371;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return (
    earthRadius *
    2 *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}

async function findNearbyPlaces(
  destination: Location
): Promise<{ places: MapPlace[]; warning?: string }> {
  const { lat, lon } = destination;

  // Search within 10 km of the destination.
  const radius = 10000;

  const query = `
    [out:json][timeout:25];

    (
      nwr(around:${radius},${lat},${lon})
        ["tourism"~"^(attraction|museum|viewpoint|zoo|theme_park|gallery|hotel|hostel|guest_house|motel|apartment)$"];

      nwr(around:${radius},${lat},${lon})
        ["amenity"~"^(restaurant|fast_food|cafe)$"];

      nwr(around:${radius},${lat},${lon})
        ["historic"~"^(castle|monument|archaeological_site)$"];

      nwr(around:${radius},${lat},${lon})
        ["natural"="beach"];

      nwr(around:${radius},${lat},${lon})
        ["leisure"="park"];
    );

    out center tags;
  `;

  let lastError = "";

  for (const server of OVERPASS_SERVERS) {
    try {
      const response = await fetch(server, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          "User-Agent":
            "VoyageAI-StudentTravelPlanner/1.0",
        },
        body: new URLSearchParams({
          data: query,
        }).toString(),
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      });

      if (!response.ok) {
        lastError = `Map server returned status ${response.status}.`;
        continue;
      }

      const data = (await response.json()) as {
        elements?: OverpassElement[];
      };

      const places: MapPlace[] = [];
      const seen = new Set<string>();

      for (const element of data.elements || []) {
        const tags = element.tags || {};

        const category = getPlaceCategory(tags);
        const name = tags.name || tags["name:en"];

        const placeLat = element.lat ?? element.center?.lat;
        const placeLon = element.lon ?? element.center?.lon;

        if (
          !category ||
          !name ||
          placeLat === undefined ||
          placeLon === undefined ||
          !Number.isFinite(placeLat) ||
          !Number.isFinite(placeLon)
        ) {
          continue;
        }

        const id = `${element.type}-${element.id}`;

        if (seen.has(id)) continue;
        seen.add(id);

        const address = [
          tags["addr:housenumber"],
          tags["addr:street"],
          tags["addr:city"],
          tags["addr:postcode"],
        ]
          .filter(Boolean)
          .join(", ");

        places.push({
          id,
          name,
          category,
          lat: placeLat,
          lon: placeLon,
          address: address || "Address not available",
        });
      }

      // Show the closest places first.
      places.sort((a, b) => {
        const distanceA = calculateDistance(
          lat,
          lon,
          a.lat,
          a.lon
        );

        const distanceB = calculateDistance(
          lat,
          lon,
          b.lat,
          b.lon
        );

        return distanceA - distanceB;
      });

      return {
        places: places.slice(0, 40),
      };
    } catch (error) {
      lastError =
        error instanceof Error
          ? error.message
          : "Unknown map service error.";

      // Try the next Overpass server.
    }
  }

  console.error("All nearby-place services failed:", lastError);

  return {
    places: [],
    warning:
      "Nearby places could not be loaded because the map places service is temporarily unavailable. The road route is still available. Please try again later.",
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const startingLocation = String(
      body.startingLocation || ""
    ).trim();

    const destination = String(
      body.destination || ""
    ).trim();

    if (!startingLocation || !destination) {
      return NextResponse.json(
        {
          error:
            "Please provide both starting location and destination.",
        },
        { status: 400 }
      );
    }

    if (
      startingLocation.length > 100 ||
      destination.length > 100
    ) {
      return NextResponse.json(
        {
          error:
            "Location names must be 100 characters or fewer.",
        },
        { status: 400 }
      );
    }

    const start = await geocodeLocation(startingLocation);
    const end = await geocodeLocation(destination);

    const routeUrl =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${start.lon},${start.lat};${end.lon},${end.lat}` +
      `?overview=full&geometries=geojson&steps=false`;

    const routeResponse = await fetch(routeUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });

    if (!routeResponse.ok) {
      throw new Error(
        "The route service is temporarily unavailable."
      );
    }

    const routeData = await routeResponse.json();

    if (
      routeData.code !== "Ok" ||
      !routeData.routes?.length
    ) {
      throw new Error(
        "No road route could be found for these locations."
      );
    }

    const selectedRoute = routeData.routes[0];

    const coordinates: [number, number][] =
      selectedRoute.geometry.coordinates.map(
        ([longitude, latitude]: [number, number]) => [
          latitude,
          longitude,
        ]
      );

    const nearbyResult = await findNearbyPlaces(end);

    return NextResponse.json({
      route: {
        start,
        destination: end,
        distanceKm: Number(
          (selectedRoute.distance / 1000).toFixed(2)
        ),
        durationMinutes: Math.round(
          selectedRoute.duration / 60
        ),
        coordinates,
        places: nearbyResult.places,
        warning: nearbyResult.warning,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to create the map route.";

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
