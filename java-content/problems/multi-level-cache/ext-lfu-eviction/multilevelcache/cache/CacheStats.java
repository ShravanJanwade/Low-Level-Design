package multilevelcache.cache;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.Map;

/** How a cache has served its reads: how many it got, how many each layer answered, and how many reached the store. */
public record CacheStats(long requests, Map<String, Long> hitsByLayer, long storeLoads) {
    public CacheStats {
        hitsByLayer = Collections.unmodifiableMap(new LinkedHashMap<>(hitsByLayer)); // keeps the layers in order
    }

    /** Reads that some layer answered. */
    public long hits() {
        return hitsByLayer.values().stream().mapToLong(Long::longValue).sum();
    }

    /** Hits divided by requests, or 0 before the first request. */
    public double hitRatio() {
        return requests == 0 ? 0 : (double) hits() / requests;
    }
}
