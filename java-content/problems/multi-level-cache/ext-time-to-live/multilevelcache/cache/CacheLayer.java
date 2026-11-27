package multilevelcache.cache;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import multilevelcache.eviction.EvictionPolicy;

/** One layer of the cache: a bounded map, safe to share, whose entries expire after the layer's time to live. */
public final class CacheLayer<K, V> {
    private static final Duration NEVER = ChronoUnit.FOREVER.getDuration();

    private final String name;
    private final int capacity;
    private final EvictionPolicy<K> eviction;
    private final Duration timeToLive;
    private final Clock clock;
    private final Map<K, Stored<V>> entries = new HashMap<>();

    /** A value and the moment the layer stored it. */
    private record Stored<V>(V value, Instant at) {}

    public CacheLayer(String name, int capacity, EvictionPolicy<K> eviction) {
        this(name, capacity, eviction, NEVER, Clock.systemUTC());
    }

    /** A layer whose entries expire timeToLive after they were stored, timed by the given clock. */
    public CacheLayer(String name, int capacity, EvictionPolicy<K> eviction, Duration timeToLive, Clock clock) {
        if (capacity < 1) {
            throw new IllegalArgumentException("A layer holds at least one entry, not " + capacity);
        }
        this.name = Objects.requireNonNull(name, "name");
        this.capacity = capacity;
        this.eviction = Objects.requireNonNull(eviction, "eviction");
        this.timeToLive = Objects.requireNonNull(timeToLive, "timeToLive");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public String name() {
        return name;
    }

    /** The value for the key, if this layer has it and it has not expired. An expired entry is dropped here. */
    public synchronized Optional<V> lookUp(K key) {
        Stored<V> stored = entries.get(key);
        if (stored == null) {
            return Optional.empty();
        }
        if (expired(stored)) {
            entries.remove(key);
            eviction.removed(key);
            return Optional.empty();
        }
        eviction.accessed(key);
        return Optional.of(stored.value());
    }

    /** Stores the value, evicting one entry first if the layer is full; returns the evicted entry, if any. */
    public synchronized Optional<Map.Entry<K, V>> store(K key, V value) {
        Objects.requireNonNull(value, "value");
        Stored<V> fresh = new Stored<>(value, clock.instant());
        if (entries.containsKey(key)) {
            entries.put(key, fresh);
            eviction.accessed(key);
            return Optional.empty();
        }
        Optional<Map.Entry<K, V>> evicted = Optional.empty();
        if (entries.size() == capacity) {
            K victim = eviction.victim();
            evicted = Optional.of(Map.entry(victim, entries.remove(victim).value()));
        }
        entries.put(key, fresh);
        eviction.added(key);
        return evicted;
    }

    /** Whether the layer holds a live entry for the key, without counting a use. */
    public synchronized boolean contains(K key) {
        Stored<V> stored = entries.get(key);
        return stored != null && !expired(stored);
    }

    /** Entries held, counting expired ones that no read has dropped yet. */
    public synchronized int size() {
        return entries.size();
    }

    private boolean expired(Stored<V> stored) {
        return Duration.between(stored.at(), clock.instant()).compareTo(timeToLive) >= 0;
    }
}
