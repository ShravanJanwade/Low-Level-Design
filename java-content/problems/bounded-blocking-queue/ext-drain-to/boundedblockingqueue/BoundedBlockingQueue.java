package boundedblockingqueue;

import java.util.Collection;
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
    private boolean closed; // guarded by lock

    public BoundedBlockingQueue(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("Capacity must be at least 1, not " + capacity);
        }
        this.items = new Object[capacity];
    }

    /** Adds the item at the tail, waiting while the queue is full. Throws once the queue is closed. */
    public void put(E item) throws InterruptedException {
        Objects.requireNonNull(item, "item");
        lock.lockInterruptibly();
        try {
            while (!closed && count == items.length) {
                notFull.await();
            }
            refuseIfClosed();
            enqueue(item);
        } finally {
            lock.unlock();
        }
    }

    /** Removes and returns the head, waiting while the queue is empty. Throws once it is closed and empty. */
    public E take() throws InterruptedException {
        lock.lockInterruptibly();
        try {
            while (!closed && count == 0) {
                notEmpty.await();
            }
            if (count == 0) {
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
            while (!closed && count == items.length) {
                if (nanosLeft <= 0) {
                    return false;
                }
                nanosLeft = notFull.awaitNanos(nanosLeft); // what is left of the wait, not the whole timeout again
            }
            refuseIfClosed();
            enqueue(item);
            return true;
        } finally {
            lock.unlock();
        }
    }

    /** Removes the head if there is one, waiting at most the timeout; empty if none appeared or the queue is closed. */
    public Optional<E> poll(long timeout, TimeUnit unit) throws InterruptedException {
        long nanosLeft = unit.toNanos(timeout);
        lock.lockInterruptibly();
        try {
            while (!closed && count == 0) {
                if (nanosLeft <= 0) {
                    return Optional.empty();
                }
                nanosLeft = notEmpty.awaitNanos(nanosLeft);
            }
            return count == 0 ? Optional.empty() : Optional.of(dequeue());
        } finally {
            lock.unlock();
        }
    }

    /** Moves up to maxItems items into the sink, oldest first, without waiting; returns how many moved. */
    public int drainTo(Collection<? super E> sink, int maxItems) {
        Objects.requireNonNull(sink, "sink");
        lock.lock();
        try {
            int moved = 0;
            while (moved < maxItems && count > 0) {
                sink.add(dequeue()); // each dequeue signals notFull once, so k free slots wake k producers
                moved++;
            }
            return moved;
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
            return count;
        } finally {
            lock.unlock();
        }
    }

    public int capacity() {
        return items.length;
    }

    /** Caller holds lock. */
    private void refuseIfClosed() {
        if (closed) {
            throw new QueueClosedException("The queue is closed, so it takes no new items");
        }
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
