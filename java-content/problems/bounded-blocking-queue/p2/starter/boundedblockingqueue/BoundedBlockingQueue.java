package boundedblockingqueue;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** A first in, first out queue with a fixed capacity: put waits while it is full, and take while it is empty. */
public final class BoundedBlockingQueue<E> {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition(); // producers wait here
    private final Condition notEmpty = lock.newCondition(); // consumers wait here
    private final Object[] items; // a ring buffer: count items, starting at head and wrapping around
    private int head; // guarded by lock
    private int count; // guarded by lock

    public BoundedBlockingQueue(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("Capacity must be at least 1, not " + capacity);
        }
        this.items = new Object[capacity];
    }

    /** Adds the item at the tail, waiting while the queue is full. */
    public void put(E item) throws InterruptedException {
        Objects.requireNonNull(item, "item");
        lock.lockInterruptibly();
        try {
            while (count == items.length) {
                notFull.await();
            }
            enqueue(item);
        } finally {
            lock.unlock();
        }
    }

    /** Removes and returns the item at the head, waiting while the queue is empty. */
    public E take() throws InterruptedException {
        lock.lockInterruptibly();
        try {
            while (count == 0) {
                notEmpty.await();
            }
            return dequeue();
        } finally {
            lock.unlock();
        }
    }

    /** Part 2: adds the item if there is room, waiting at most the timeout for some; false if none appeared. */
    public boolean offer(E item, long timeout, TimeUnit unit) throws InterruptedException {
        throw new UnsupportedOperationException(
                "Part 2: wait on notFull with awaitNanos until there is room or the time is up");
    }

    /** Part 2: removes the head if there is one, waiting at most the timeout; empty if none appeared. */
    public Optional<E> poll(long timeout, TimeUnit unit) throws InterruptedException {
        throw new UnsupportedOperationException(
                "Part 2: wait on notEmpty with awaitNanos until an item arrives or the time is up");
    }

    public int size() {
        lock.lock();
        try {
            return count;
        } finally {
            lock.unlock();
        }
    }

    public int capacity() {
        return items.length;
    }

    /** Stores the item at the tail and wakes one waiting consumer. Caller holds lock, and there is room. */
    private void enqueue(E item) {
        items[(head + count) % items.length] = item;
        count++;
        notEmpty.signal();
    }

    /** Removes the head and wakes one waiting producer. Caller holds lock, and the queue is not empty. */
    private E dequeue() {
        @SuppressWarnings("unchecked") // only enqueue stores items, and it takes only E
        E item = (E) items[head];
        items[head] = null; // the queue no longer keeps the item alive
        head = (head + 1) % items.length;
        count--;
        notFull.signal();
        return item;
    }
}
