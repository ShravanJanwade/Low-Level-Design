package boundedblockingqueue;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/** Runs every part, then a prioritized queue: the same waiting, with a heap in place of the ring buffer. */
public final class Main {
    private static final int ORDERS = 10;

    public static void main(String[] args) throws InterruptedException {
        cashierToBarista();
        timeouts();
        rush();
        urgentFirst();
    }

    /** A prioritized queue hands the barista the most urgent order first; the waiting code is unchanged. */
    private static void urgentFirst() throws InterruptedException {
        BoundedBlockingQueue<Integer> urgency = BoundedBlockingQueue.prioritized(4, Comparator.reverseOrder());
        urgency.put(3);
        urgency.put(9);
        urgency.put(5);
        List<Integer> served = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            served.add(urgency.take());
        }
        System.out.println("A prioritized queue served urgency " + served + ", highest first");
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

    /** Three cashiers and two baristas share one queue; closing it tells the baristas the rush is over. */
    private static void rush() throws InterruptedException {
        BoundedBlockingQueue<Integer> orders = new BoundedBlockingQueue<>(4);
        List<Thread> cashiers = new ArrayList<>();
        for (int c = 1; c <= 3; c++) {
            int first = c * 100;
            cashiers.add(start("cashier-" + c, () -> {
                for (int i = 1; i <= 5; i++) {
                    putQuietly(orders, first + i);
                }
            }));
        }
        Set<Integer> made = ConcurrentHashMap.newKeySet();
        AtomicInteger madeCount = new AtomicInteger();
        List<Thread> baristas = new ArrayList<>();
        for (int b = 1; b <= 2; b++) {
            baristas.add(start("barista-" + b, () -> makeUntilClosed(orders, made, madeCount)));
        }
        for (Thread cashier : cashiers) {
            cashier.join();
        }
        orders.close(); // every order is in; the baristas finish what is left, then stop
        for (Thread barista : baristas) {
            barista.join();
        }
        System.out.println("3 cashiers put 15 orders; 2 baristas made " + madeCount.get() + ", "
                + made.size() + " different; closed: " + orders.isClosed());
    }

    private static void makeUntilClosed(BoundedBlockingQueue<Integer> orders, Set<Integer> made, AtomicInteger count) {
        try {
            while (true) {
                made.add(orders.take());
                count.incrementAndGet();
            }
        } catch (QueueClosedException rushIsOver) {
            // the queue is closed and empty: nothing left to make
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static Thread start(String name, Runnable work) {
        Thread thread = new Thread(work, name);
        thread.start();
        return thread;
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
