package dailygrind.counter;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;
import java.util.concurrent.locks.Condition;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

/** The pickup shelf: baristas put finished drinks on it, and servers take them off in order. */
public final class PickupShelf {
    private final int capacity;
    private final Deque<String> cups = new ArrayDeque<>(); // guarded by lock
    private final Lock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition();
    private final Condition notEmpty = lock.newCondition();

    public PickupShelf(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("The shelf needs room for at least one cup");
        }
        this.capacity = capacity;
    }

    /** Waits while the shelf is full, then puts the drink on it. */
    public void put(String drink) throws InterruptedException {
        Objects.requireNonNull(drink, "drink");
        lock.lock();
        try {
            while (cups.size() == capacity) {
                notFull.await();
            }
            cups.addLast(drink);
            notEmpty.signal();
        } finally {
            lock.unlock();
        }
    }

    /** Waits while the shelf is empty, then takes the drink that has waited longest. */
    public String take() throws InterruptedException {
        lock.lock();
        try {
            while (cups.isEmpty()) {
                notEmpty.await();
            }
            String drink = cups.removeFirst();
            notFull.signal();
            return drink;
        } finally {
            lock.unlock();
        }
    }
}
