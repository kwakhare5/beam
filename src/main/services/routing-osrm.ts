interface Coords {
  lat: number;
  lon: number;
}

interface GeocodeOutcome {
  coords: Coords | null;
  cacheable: boolean;
}

const USER_AGENT = 'BeamDesktop/0.1 (https://github.com/kwakhare5/beam)';
const DEFAULT_GEOCODE_INTERVAL_MS = 1000;
const DEFAULT_429_COOLDOWN_MS = 15_000;
const MAX_COOLDOWN_MS = 60_000;
const INLINE_RETRY_WAIT_MAX_SEC = 5;

async function sleepUntil(targetMs: number): Promise<void> {
  while (true) {
    const remaining = targetMs - Date.now();
    if (remaining <= 0) return;
    await new Promise<void>((resolve) => setTimeout(resolve, remaining));
  }
}

/**
 * Resolves driving travel minutes between originAddress and destination via
 * Nominatim geocoding + OSRM public routing, with in-memory caching, rate-limit
 * spacing, and offline fallback.
 */
export class RoutingOsrmService {
  private readonly geocodeCache = new Map<string, Coords | null>();
  private readonly geocodeInflight = new Map<string, Promise<GeocodeOutcome>>();
  private readonly routeCache = new Map<string, { minutes: number | null; cachedAtMs: number }>();
  private geocodeQueue: Promise<void> = Promise.resolve();
  private nextGeocodeAllowedAtMs = 0;
  private nominatimCooldownUntilMs = 0;

  constructor(
    private readonly minGeocodeIntervalMs = DEFAULT_GEOCODE_INTERVAL_MS,
    private readonly default429CooldownMs = DEFAULT_429_COOLDOWN_MS,
  ) {}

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
      const fromRes = await this.geocode(orig);
      if (!fromRes.coords) {
        if (fromRes.cacheable) {
          this.routeCache.set(cacheKey, { minutes: null, cachedAtMs: Date.now() });
        }
        return null;
      }

      const toRes = await this.geocode(dest);
      if (!toRes.coords) {
        if (fromRes.cacheable && toRes.cacheable) {
          this.routeCache.set(cacheKey, { minutes: null, cachedAtMs: Date.now() });
        }
        return null;
      }

      const url = `https://router.project-osrm.org/route/v1/driving/${fromRes.coords.lon},${fromRes.coords.lat};${toRes.coords.lon},${toRes.coords.lat}?overview=false`;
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

  private enqueueGeocode<T>(task: () => Promise<T>): Promise<T> {
    const run = this.geocodeQueue.then(task, task);
    this.geocodeQueue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  private async geocode(query: string): Promise<GeocodeOutcome> {
    const key = query.toLowerCase();
    if (this.geocodeCache.has(key)) {
      return { coords: this.geocodeCache.get(key) ?? null, cacheable: true };
    }
    const existing = this.geocodeInflight.get(key);
    if (existing) {
      return existing;
    }

    const promise = this.enqueueGeocode(async (): Promise<GeocodeOutcome> => {
      if (this.geocodeCache.has(key)) {
        return { coords: this.geocodeCache.get(key) ?? null, cacheable: true };
      }
      if (Date.now() < this.nominatimCooldownUntilMs) {
        return { coords: null, cacheable: false };
      }

      let extraWaitMs = 0;
      try {
        await sleepUntil(this.nextGeocodeAllowedAtMs);
        if (Date.now() < this.nominatimCooldownUntilMs) {
          return { coords: null, cacheable: false };
        }

        const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
        const resp = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });

        if (resp.status === 429) {
          const retryHeader = resp.headers.get('Retry-After');
          let retrySec = retryHeader ? Number(retryHeader) : NaN;
          if (!Number.isFinite(retrySec) && retryHeader) {
            const retryDateMs = Date.parse(retryHeader);
            if (Number.isFinite(retryDateMs)) {
              retrySec = Math.max(1, Math.ceil((retryDateMs - Date.now()) / 1000));
            }
          }
          if (Number.isFinite(retrySec) && retrySec > 0) {
            if (retrySec <= INLINE_RETRY_WAIT_MAX_SEC) {
              extraWaitMs = retrySec * 1000;
            } else {
              this.nominatimCooldownUntilMs = Date.now() + Math.min(retrySec * 1000, MAX_COOLDOWN_MS);
            }
          } else if (this.default429CooldownMs > 0) {
            this.nominatimCooldownUntilMs = Date.now() + this.default429CooldownMs;
          }
          return { coords: null, cacheable: false };
        }

        if (!resp.ok) {
          return { coords: null, cacheable: false };
        }

        const list = (await resp.json()) as Array<{ lat?: string; lon?: string }>;
        const first = list[0];
        if (!first?.lat || !first?.lon) {
          this.geocodeCache.set(key, null);
          return { coords: null, cacheable: true };
        }
        const coords = { lat: Number(first.lat), lon: Number(first.lon) };
        if (!Number.isFinite(coords.lat) || !Number.isFinite(coords.lon)) {
          this.geocodeCache.set(key, null);
          return { coords: null, cacheable: true };
        }
        this.geocodeCache.set(key, coords);
        return { coords, cacheable: true };
      } catch {
        return { coords: null, cacheable: false };
      } finally {
        this.nextGeocodeAllowedAtMs = Date.now() + Math.max(this.minGeocodeIntervalMs, extraWaitMs);
      }
    }).finally(() => {
      this.geocodeInflight.delete(key);
    });

    this.geocodeInflight.set(key, promise);
    return promise;
  }
}
