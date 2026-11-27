package boundedblockingqueue;

/** A first in, first out queue with a fixed capacity: put waits while it is full, and take while it is empty. */
public final class BoundedBlockingQueue<E> {

    public BoundedBlockingQueue(int capacity) {
        throw new UnsupportedOperationException(
                "Part 1: set up the item store, a ReentrantLock and its two Conditions");
    }

    /** Adds the item at the tail, waiting while the queue is full. */
    public void put(E item) throws InterruptedException {
        throw new UnsupportedOperationException("Part 1: wait on notFull while the queue is full, then add the item");
    }

    /** Removes and returns the item at the head, waiting while the queue is empty. */
    public E take() throws InterruptedException {
        throw new UnsupportedOperationException("Part 1: wait on notEmpty while the queue is empty, then remove the head");
    }

    public int size() {
        throw new UnsupportedOperationException("Part 1: count the items waiting in the queue");
    }

    public int capacity() {
        throw new UnsupportedOperationException("Part 1: return the most items the queue holds");
    }
}
