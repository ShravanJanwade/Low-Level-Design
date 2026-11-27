package eventbus;

import eventbus.bus.EventBus;
import eventbus.bus.Subscription;
import eventbus.events.OrderEvent;
import eventbus.events.OrderPlaced;
import eventbus.events.PaymentFailed;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/** Runs parts 1 and 2: the subscribers on the publisher's thread, then on a pool, each one in its own lane. */
public final class Main {
    private static final int ORDERS = 5;

    public static void main(String[] args) throws InterruptedException {
        onThePublishersThread();
        onAPool();
    }

    private static void onThePublishersThread() {
        EventBus bus = new EventBus(Runnable::run); // a direct executor: every delivery runs inside publish
        bus.subscribe("inventory", OrderPlaced.class,
                placed -> System.out.println("inventory reserves stock for " + placed.orderId()));
        bus.subscribe("mailer", OrderEvent.class,
                event -> System.out.println("mailer writes about " + event.getClass().getSimpleName() + " " + event.orderId()));
        Subscription audit = bus.subscribe("audit", Object.class, event -> System.out.println("audit records " + event));

        bus.publish(new OrderPlaced("A-17", 1250));
        bus.publish(new PaymentFailed("A-17", "card declined"));
        audit.cancel();
        bus.publish(new OrderPlaced("A-18", 990));
    }

    /** Two threads serve three subscribers. Each subscriber still hears its events in the order they were published. */
    private static void onAPool() throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            EventBus bus = new EventBus(pool);
            List<String> inventory = Collections.synchronizedList(new ArrayList<>());
            List<String> mailer = Collections.synchronizedList(new ArrayList<>());
            CountDownLatch delivered = new CountDownLatch(2 * ORDERS);
            bus.subscribe("inventory", OrderPlaced.class, placed -> {
                inventory.add(placed.orderId());
                delivered.countDown();
            });
            bus.subscribe("mailer", OrderPlaced.class, placed -> {
                mailer.add(placed.orderId());
                delivered.countDown();
                if (placed.orderId().equals("B-3")) {
                    throw new IllegalStateException("the mail server is down");
                }
            });
            for (int n = 1; n <= ORDERS; n++) {
                bus.publish(new OrderPlaced("B-" + n, n * 100));
            }
            delivered.await(5, TimeUnit.SECONDS);
            System.out.println("On a pool of 2 threads, inventory heard " + List.copyOf(inventory));
            System.out.println("mailer heard " + List.copyOf(mailer) + ", though it failed on B-3");
        } finally {
            pool.shutdown();
            pool.awaitTermination(5, TimeUnit.SECONDS);
        }
    }
}
