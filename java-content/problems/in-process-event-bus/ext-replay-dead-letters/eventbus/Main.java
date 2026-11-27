package eventbus;

import eventbus.bus.DeadLetter;
import eventbus.bus.EventBus;
import eventbus.bus.RetryPolicy;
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
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

/** Runs every part, then replays one subscriber's dead letters once its outage is over. */
public final class Main {
    private static final int ORDERS = 5;

    public static void main(String[] args) throws InterruptedException {
        onThePublishersThread();
        onAPool();
        retriesAndDeadLetters();
        replay();
    }

    /** The mail server comes back, and the operator replays only the mailer's dead letters. */
    private static void replay() {
        EventBus bus = new EventBus(Runnable::run, RetryPolicy.never());
        AtomicBoolean mailServerUp = new AtomicBoolean(false);
        AtomicInteger inventoryCalls = new AtomicInteger();
        bus.subscribe("inventory", OrderPlaced.class, placed -> inventoryCalls.incrementAndGet());
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            if (!mailServerUp.get()) {
                throw new IllegalStateException("no mail server");
            }
            System.out.println("mailer finally writes about " + placed.orderId());
        });
        bus.publish(new OrderPlaced("D-1", 100));
        bus.publish(new OrderPlaced("D-2", 200));
        System.out.println("Dead letters while the mail server is down: " + bus.deadLetters().size());

        mailServerUp.set(true);
        int replayed = bus.replayDeadLetters("mailer");
        System.out.println("Replayed " + replayed + " to the mailer; dead letters left: " + bus.deadLetters().size()
                + "; inventory was called " + inventoryCalls.get() + " times, not again");
    }

    private static void onThePublishersThread() {
        EventBus bus = new EventBus(Runnable::run, RetryPolicy.never()); // every delivery runs inside publish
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

    /** Two threads serve two subscribers. Each subscriber still hears its events in the order they were published. */
    private static void onAPool() throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        try {
            EventBus bus = new EventBus(pool, RetryPolicy.never());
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
            });
            for (int n = 1; n <= ORDERS; n++) {
                bus.publish(new OrderPlaced("B-" + n, n * 100));
            }
            delivered.await(5, TimeUnit.SECONDS);
            System.out.println("On a pool of 2 threads, inventory heard " + List.copyOf(inventory));
            System.out.println("and mailer heard " + List.copyOf(mailer));
        } finally {
            pool.shutdown();
            pool.awaitTermination(5, TimeUnit.SECONDS);
        }
    }

    /** Inventory's database is busy twice, then answers; the mailer cannot reach its server at all. */
    private static void retriesAndDeadLetters() throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        EventBus bus = new EventBus(pool, RetryPolicy.upTo(3));
        AtomicInteger inventoryAttempts = new AtomicInteger();
        bus.subscribe("inventory", OrderPlaced.class, placed -> {
            if (inventoryAttempts.incrementAndGet() < 3) {
                throw new IllegalStateException("the stock database is busy");
            }
        });
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            throw new IllegalStateException("no mail server");
        });
        bus.publish(new OrderPlaced("C-1", 500));
        pool.shutdown(); // queued deliveries still finish; then the pool stops
        pool.awaitTermination(5, TimeUnit.SECONDS);

        System.out.println("With up to 3 attempts, inventory succeeded on attempt " + inventoryAttempts.get());
        for (DeadLetter dead : bus.deadLetters()) {
            System.out.println("Dead letter: " + dead.subscriber() + " gave up on " + dead.event() + " after "
                    + dead.attempts() + " attempts: " + dead.lastFailure().getMessage());
        }
    }
}
