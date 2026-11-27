package lrucache;

import java.time.Instant;

/** One cache entry with its expiry time and weight, linked to its neighbors in the recency list. */
final class Node<K, V> {
    /** The expiry time of an entry without a time to live: no clock ever reaches it. */
    static final Instant NEVER = Instant.MAX;

    final K key;
    V value;
    Instant expiresAt;
    int weight;
    Node<K, V> prev;
    Node<K, V> next;

    Node(K key, V value) {
        this(key, value, NEVER);
    }

    Node(K key, V value, Instant expiresAt) {
        this.key = key;
        this.value = value;
        this.expiresAt = expiresAt;
    }

    /** True from the instant the time to live runs out: an entry is live strictly before it. */
    boolean isExpiredAt(Instant now) {
        return !now.isBefore(expiresAt);
    }
}
