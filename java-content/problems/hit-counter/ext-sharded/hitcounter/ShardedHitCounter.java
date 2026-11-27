package hitcounter;

import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * Splits keys across several KeyedHitCounters, each with its own lock, so threads hitting different keys rarely wait
 * for each other. A key always goes to the shard its hash code picks.
 */
public final class ShardedHitCounter<K> {
    private final List<KeyedHitCounter<K>> shards;

    public ShardedHitCounter(Clock clock, int shardCount, int maxKeysPerShard) {
        Objects.requireNonNull(clock, "clock");
        if (shardCount < 1) {
            throw new IllegalArgumentException("At least one shard is needed: " + shardCount);
        }
        List<KeyedHitCounter<K>> built = new ArrayList<>();
        for (int i = 0; i < shardCount; i++) {
            built.add(new KeyedHitCounter<>(clock, maxKeysPerShard));
        }
        this.shards = List.copyOf(built);
    }

    public void hit(K key) {
        shardFor(key).hit(key);
    }

    public int count(K key) {
        return shardFor(key).count(key);
    }

    /** The sum of every shard's total. Each shard is read under its own lock, so a busy counter gives a moment-by-moment figure. */
    public int total() {
        int total = 0;
        for (KeyedHitCounter<K> shard : shards) {
            total += shard.total();
        }
        return total;
    }

    private KeyedHitCounter<K> shardFor(K key) {
        return shards.get(Math.floorMod(Objects.requireNonNull(key, "key").hashCode(), shards.size()));
    }
}
