package inmemorypubsub.repository;

import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Keeps group positions in a concurrent map. Each call is safe from any thread, but a read followed
 * by a save is two calls, so callers still guard that pair. Leave this file as it is.
 */
public final class InMemoryOffsetStore implements OffsetStore {
    private final Map<String, Long> positions = new ConcurrentHashMap<>();

    @Override
    public long position(String group, String topic, int partition) {
        return positions.getOrDefault(key(group, topic, partition), 0L);
    }

    @Override
    public void save(String group, String topic, int partition, long offset) {
        if (offset < 0) {
            throw new IllegalArgumentException("Offsets start at 0, got " + offset);
        }
        positions.put(key(group, topic, partition), offset);
    }

    private static String key(String group, String topic, int partition) {
        return Objects.requireNonNull(group, "group") + "/" + Objects.requireNonNull(topic, "topic") + "/" + partition;
    }
}
