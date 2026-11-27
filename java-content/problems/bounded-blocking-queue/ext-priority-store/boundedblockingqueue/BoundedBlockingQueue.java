package boundedblockingqueue;

import java.util.Comparator;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.ReentrantLock;

/** A queue with a fixed capacity: put waits while it is full, take while it is empty, and its store picks the order. */
public final class BoundedBlockingQueue<E> {
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition(); // producers wait here
    private final Condition notEmpty = lock.newCondition(); // consumers wait here
    private final ItemStore<E> store; // guarded by lock
    private final int capacity;
    private boolean closed; // guarded by lock

    /** A first in, first out queue backed by a ring buffer. */
    public BoundedBlockingQueue(int capacity) {
        this(checked(capacity), new RingBufferStore<>(capacity));
    }

    private BoundedBlockingQueue(int capacity, ItemStore<E> store) {
        this.capacity = capacity;
        this.store = store;
    }

    /** A queue that hands out whichever item comes first in the given order, not the oldest. */
    public static <E> BoundedBlockingQueue<E> prioritized(int capacity, Comparator<? super E> order) {
        return new BoundedBlockingQueue<>(checked(capacity), new PriorityStore<>(order));
    }

    /** Adds the item, waiting while the queue is full. Throws once the queue is closed. */
    public void put(E item) throws InterruptedException {
        Objects.requireNonNull(item, "item");
        lock.lockInterruptibly();
        try {
            while (!closed && store.size() == capacity) {
                notFull.await();
            }
            refuseIfClosed();
            enqueue(item);
        } finally {
            lock.unlock();
        }
    }

    /** Removes and returns the next item, waiting while the queue is empty. Throws once it is closed and empty. */
    public E take() throws InterruptedException {
        lock.lockInterruptibly();
        try {
            while (!closed && store.size() == 0) {
                notEmpty.await();
            }
            if (store.size() == 0) {
                throw new QueueClosedException("The queue is closed and empty");
            }
            return dequeue();
        } finally {
            lock.unlock();
        }
    }

    /** Adds the item if there is room, waiting at most the timeout for some; false if none appeared. */
    public boolean offer(E item, long timeout, TimeUnit unit) throws InterruptedException {
        Objects.requireNonNull(item, "item");
        long nanosLeft = unit.toNanos(timeout);
        lock.lockInterruptibly();
        try {
            while (!closed && store.size() == capacity) {
                if (nanosLeft <= 0) {
                    return false;
                }
                nanosLeft = notFull.awaitNanos(nanosLeft);
            }
            refuseIfClosed();
            enqueue(item);
            return true;
        } finally {
            lock.unlock();
        }
    }

    /** Removes the next item if there is one, waiting at most the timeout; empty if none appeared or the queue is closed. */
    public Optional<E> poll(long timeout, TimeUnit unit) throws InterruptedException {
        long nanosLeft = unit.toNanos(timeout);
        lock.lockInterruptibly();
        try {
            while (!closed && store.size() == 0) {
                if (nanosLeft <= 0) {
                    return Optional.empty();
                }
                nanosLeft = notEmpty.awaitNanos(nanosLeft);
            }
            return store.size() == 0 ? Optional.empty() : Optional.of(dequeue());
        } finally {
            lock.unlock();
        }
    }

    /** Refuses new items from now on, and wakes every waiting thread so it can see the queue is closed. */
    public void close() {
        lock.lock();
        try {
            closed = true;
            notFull.signalAll();
            notEmpty.signalAll();
        } finally {
            lock.unlock();
        }
    }

    public boolean isClosed() {
        lock.lock();
        try {
            return closed;
        } finally {
            lock.unlock();
        }
    }

    public int size() {
        lock.lock();
        try {
            return store.size();
        } finally {
            lock.unlock();
        }
    }

    public int capacity() {
        return capacity;
    }

    private static int checked(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("Capacity must be at least 1, not " + capacity);
        }
        return capacity;
    }

    /** Caller holds lock. */
    private void refuseIfClosed() {
        if (closed) {
            throw new QueueClosedException("The queue is closed, so it takes no new items");
        }
    }

    /** Stores the item and wakes one waiting consumer. Caller holds lock, and there is room. */
    private void enqueue(E item) {
        store.add(item);
        notEmpty.signal();
    }

    /** Removes the next item and wakes one waiting producer. Caller holds lock, and the queue is not empty. */
    private E dequeue() {
        E item = store.removeNext();
        notFull.signal();
        return item;
    }
}
