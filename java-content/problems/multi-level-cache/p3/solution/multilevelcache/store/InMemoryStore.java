package multilevelcache.store;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/** A BackingStore kept in a map. It counts its loads and saves, so a demo can show the round trips a cache saves. */
public final class InMemoryStore<K, V> implements BackingStore<K, V> {
    private final Map<K, V> data = new ConcurrentHashMap<>();
    private final AtomicInteger loads = new AtomicInteger();
    private final AtomicInteger saves = new AtomicInteger();

    public InMemoryStore(Map<K, V> initial) {
        data.putAll(initial);
    }

    @Override
    public Optional<V> load(K key) {
        loads.incrementAndGet();
        return Optional.ofNullable(data.get(key));
    }

    @Override
    public void save(K key, V value) {
        saves.incrementAndGet();
        data.put(key, value);
    }

    /** What the store holds for the key, without counting a load. */
    public Optional<V> peek(K key) {
        return Optional.ofNullable(data.get(key));
    }

    public int loads() {
        return loads.get();
    }

    public int saves() {
        return saves.get();
    }
}
