package lrucache;

/** Why the cache evicted an entry. */
public enum EvictionCause {
    /** The cache was full, and this was its least recently used entry, still live. */
    CAPACITY,
    /** The entry's time to live had run out. */
    EXPIRED
}
