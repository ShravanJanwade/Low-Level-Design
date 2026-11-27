package dailygrind.orders;

import java.util.Objects;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.TimeUnit;

/** Takes orders and puts them on the counter, a bounded queue the baristas take from. */
public final class Till {
    private final BlockingQueue<Order> counter;
    private int nextNumber = 1; // used only by the till's own thread

    public Till(BlockingQueue<Order> counter) {
        this.counter = Objects.requireNonNull(counter, "counter");
    }

    /** Puts a new order on the counter, waiting while the counter is full. */
    public Order placeOrder(String drink) throws InterruptedException {
        Order order = new Order(nextNumber, drink);
        counter.put(order);
        nextNumber++;
        return order;
    }

    /** Puts a new order on the counter only if a space frees up within the timeout. */
    public boolean tryPlaceOrder(String drink, long timeout, TimeUnit unit)
            throws InterruptedException {
        Order order = new Order(nextNumber, drink);
        if (!counter.offer(order, timeout, unit)) {
            return false;
        }
        nextNumber++;
        return true;
    }

    /** Ends the shift: the poison pill joins the line behind every order already placed. */
    public void close() throws InterruptedException {
        counter.put(Order.CLOSED);
    }
}
