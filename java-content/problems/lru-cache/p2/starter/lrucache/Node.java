package lrucache;

/** One cache entry, linked to its neighbors in the recency list. */
final class Node<K, V> {
    final K key;
    V value;
    Node<K, V> prev;
    Node<K, V> next;

    Node(K key, V value) {
        this.key = key;
        this.value = value;
    }
}
