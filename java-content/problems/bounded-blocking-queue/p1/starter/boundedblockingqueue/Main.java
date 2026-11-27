package boundedblockingqueue;

import java.util.ArrayList;
import java.util.List;

/** Runs part 1: a cashier thread puts ten orders through a queue of three, and a barista thread takes them. */
public final class Main {
    private static final int ORDERS = 10;

    public static void main(String[] args) throws InterruptedException {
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
