package boundedblockingqueue;

/** Oldest first: a fixed array used as a ring buffer, so add and removeNext are O(1). */
final class RingBufferStore<E> implements ItemStore<E> {
    private final Object[] items;
    private int head;
    private int count;

    RingBufferStore(int capacity) {
        this.items = new Object[capacity];
    }

    @Override
    public void add(E item) {
        items[(head + count) % items.length] = item;
        count++;
    }

    @Override
    public E removeNext() {
        @SuppressWarnings("unchecked") // only add stores items, and it takes only E
        E item = (E) items[head];
        items[head] = null;
        head = (head + 1) % items.length;
        count--;
        return item;
    }

    @Override
    public int size() {
        return count;
    }
}
