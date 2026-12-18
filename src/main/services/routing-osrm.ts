interface Coords {
  lat: number;
  lon: number;
}

const USER_AGENT = 'BeamDesktop/0.2 (https://github.com/kwakhare5/beam)';

/**
 * Resolves driving travel minutes between originAddress and destination via
 * Nominatim geocoding + OSRM public routing, with in-memory caching and offline fallback.
 */
export class RoutingOsrmService {
  private readonly geocodeCache = new Map<string, Coords | null>();
  private readonly geocodeInflight = new Map<string, Promise<Coords | null>>();
  private readonly routeCache = new Map<string, { minutes: number | null; cachedAtMs: number }>();

  async estimateDrivingMinutes(origin: string, destination: string): Promise<number | null> {
    const orig = origin.trim();
    const dest = destination.trim();
    if (!orig || !dest) return null;
    if (/^https?:\/\//i.test(dest)) return null;

    const cacheKey = `${orig.toLowerCase()}->${dest.toLowerCase()}`;
    const hit = this.routeCache.get(cacheKey);
    if (hit && Date.now() - hit.cachedAtMs < 30 * 60_000) {
      return hit.minutes;
    }

    try {
      const [fromCoords, toCoords] = await Promise.all([this.geocode(orig), this.geocode(dest)]);
      if (!fromCoords || !toCoords) {
        this.routeCache.set(cacheKey, { minutes: null, cachedAtMs: Date.now() });
        return null;
      }

      const url = `https://router.project-osrm.org/route/v1/driving/${fromCoords.lon},${fromCoords.lat};${toCoords.lon},${toCoords.lat}?overview=false`;
      const resp = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
      if (!resp.ok) return null;

      const data = (await resp.json()) as {
        routes?: Array<{ duration?: number }>;
      };
      const durationSec = data.routes?.[0]?.duration;
      const minutes =
        typeof durationSec === 'number' && Number.isFinite(durationSec)
          ? Math.max(1, Math.round(durationSec / 60))
          : null;

      this.routeCache.set(cacheKey, { minutes, cachedAtMs: Date.now() });
      return minutes;
    } catch {
      return null;
    }
  }

  private async geocode(query: string): Promise<Coords | null> {
    const key = query.toLowerCase();
    if (this.geocodeCache.has(key)) {
      return this.geocodeCache.get(key) ?? null;
    }
    const existing = this.geocodeInflight.get(key);
    if (existing) {
      return existing;
    }

    const promise = (async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
        const resp = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
        if (!resp.ok) return null;
        const list = (await resp.json()) as Array<{ lat?: string; lon?: string }>;
        const first = list[0];
        if (!first?.lat || !first?.lon) {
          this.geocodeCache.set(key, null);
          return null;
        }
        const coords = { lat: Number(first.lat), lon: Number(first.lon) };
        if (!Number.isFinite(coords.lat) || !Number.isFinite(coords.lon)) {
          this.geocodeCache.set(key, null);
          return null;
        }
        this.geocodeCache.set(key, coords);
        return coords;
      } catch {
        return null;
      } finally {
        this.geocodeInflight.delete(key);
      }
    })();

    this.geocodeInflight.set(key, promise);
    return promise;
  }
}
