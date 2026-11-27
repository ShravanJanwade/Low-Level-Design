package lrucache;

/** A snapshot of the cache's counters: hits, misses and evictions. */
public record CacheStats(long hits, long misses, long evictions) {
    public CacheStats {
        if (hits < 0 || misses < 0 || evictions < 0) {
            throw new IllegalArgumentException("counts cannot be negative");
        }
    }

    /** The share of lookups that found their key, or 1.0 before the first lookup. */
    public double hitRatio() {
        long lookups = hits + misses;
        return lookups == 0 ? 1.0 : (double) hits / lookups;
    }
}
