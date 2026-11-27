package boundedblockingqueue;

import java.util.Comparator;
import java.util.Objects;
import java.util.PriorityQueue;

/** First in the given order: a binary heap, so add and removeNext are O(log n). */
final class PriorityStore<E> implements ItemStore<E> {
    private final PriorityQueue<E> heap;

    PriorityStore(Comparator<? super E> order) {
        this.heap = new PriorityQueue<>(Objects.requireNonNull(order, "order"));
    }

    @Override
    public void add(E item) {
        heap.add(item);
    }

    @Override
    public E removeNext() {
        return heap.remove();
    }

    @Override
    public int size() {
        return heap.size();
    }
}
