package lrucache;

import java.util.ArrayList;
import java.util.List;

/**
 * A doubly linked list of nodes from most to least recently used. Sentinel nodes at both ends mean
 * adding or unlinking a node never needs a special case for an empty list or an end.
 */
final class RecencyList<K, V> {
    private final Node<K, V> head = new Node<>(null, null);
    private final Node<K, V> tail = new Node<>(null, null);

    RecencyList() {
        head.next = tail;
        tail.prev = head;
    }

    /** Links a node in at the front, as the most recently used. */
    void addFirst(Node<K, V> node) {
        node.prev = head;
        node.next = head.next;
        head.next.prev = node;
        head.next = node;
    }

    /** Unlinks a node from wherever it sits: O(1), because it knows both neighbors. */
    void unlink(Node<K, V> node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
        node.prev = null;
        node.next = null;
    }

    /** Moves a node to the front, because it was just used. */
    void moveToFront(Node<K, V> node) {
        unlink(node);
        addFirst(node);
    }

    /** The least recently used node. */
    Node<K, V> last() {
        if (tail.prev == head) {
            throw new IllegalStateException("the list is empty");
        }
        return tail.prev;
    }

    /** A copy of the nodes from most to least recently used, so callers may unlink as they go. */
    List<Node<K, V>> nodes() {
        List<Node<K, V>> nodes = new ArrayList<>();
        for (Node<K, V> node = head.next; node != tail; node = node.next) {
            nodes.add(node);
        }
        return nodes;
    }

    /** The keys from most to least recently used, in a list callers cannot change. */
    List<K> keys() {
        return nodes().stream().map(node -> node.key).toList();
    }
}
