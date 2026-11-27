package boundedblockingqueue;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

/** Runs parts 1 and 2: orders flow from cashier to barista, then offer and poll wait with timeouts. */
public final class Main {
    private static final int ORDERS = 10;

    public static void main(String[] args) throws InterruptedException {
        cashierToBarista();
        timeouts();
    }

    private static void cashierToBarista() throws InterruptedException {
        BoundedBlockingQueue<Integer> orders = new BoundedBlockingQueue<>(3);
        List<Integer> made = new ArrayList<>(); // only the barista adds to it, and main reads it after join
        Thread cashier = new Thread(() -> {
            for (int order = 1; order <= ORDERS; order++) {
                putQuietly(orders, order);
            }
        }, "cashier");
        Thread barista = new Thread(() -> {
            for (int i = 0; i < ORDERS; i++) {
                made.add(takeQuietly(orders));
            }
        }, "barista");
        cashier.start();
        barista.start();
        cashier.join();
        barista.join();

        System.out.println("A queue of " + orders.capacity() + " carried " + ORDERS + " orders from cashier to barista");
        System.out.println("The barista made them in order: " + made);
        System.out.println("Orders left in the queue: " + orders.size());
    }

    /** offer and poll give up when their time is up, and succeed when the other side shows up in time. */
    private static void timeouts() throws InterruptedException {
        BoundedBlockingQueue<Integer> full = new BoundedBlockingQueue<>(2);
        full.put(1);
        full.put(2);
        System.out.println("offer(3) for 50 ms on a full queue of 2: " + full.offer(3, 50, TimeUnit.MILLISECONDS));

        BoundedBlockingQueue<Integer> empty = new BoundedBlockingQueue<>(2);
        System.out.println("poll() for 50 ms on an empty queue: " + empty.poll(50, TimeUnit.MILLISECONDS));

        Thread lateCashier = new Thread(() -> putQuietly(empty, 11), "late cashier");
        lateCashier.start();
        System.out.println("poll() for up to 5 s while another thread puts order 11: "
                + empty.poll(5, TimeUnit.SECONDS));
        lateCashier.join();
    }

    private static void putQuietly(BoundedBlockingQueue<Integer> queue, int order) {
        try {
            queue.put(order);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static Integer takeQuietly(BoundedBlockingQueue<Integer> queue) {
        try {
            return queue.take();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return -1;
        }
    }
}
