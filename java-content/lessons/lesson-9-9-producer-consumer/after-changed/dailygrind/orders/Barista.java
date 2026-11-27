package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.BlockingQueue;

/** Takes orders off the counter and makes them until the till closes. */
public final class Barista implements Runnable {
    private final BlockingQueue<Order> counter;
    private final List<Order> made = new ArrayList<>(); // touched only by this barista's thread

    public Barista(BlockingQueue<Order> counter) {
        this.counter = Objects.requireNonNull(counter, "counter");
    }

    @Override
    public void run() {
        try {
            while (true) {
                Order order = counter.take();
                if (order == Order.CLOSED) {
                    return;
                }
                made.add(order);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** The orders this barista made, oldest first; read it after the barista's thread ends. */
    public List<Order> made() {
        return List.copyOf(made);
    }
}
