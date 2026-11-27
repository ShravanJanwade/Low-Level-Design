import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.LongAdder;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** The concurrency toolkit at a café with four tills; each run prints the same lines. */
public class Main {
    private static final int TILLS = 4;
    private static final int CUPS_PER_TILL = 1_000;
    private static final int MACHINES = 2;
    private static final int QUEUE_CAPACITY = 2;
    private static final long SHOT_MS = 10;
    private static final long WAIT_MS = 50;
    private static final long WAIT_SECONDS = 5;
    private static final long BEANS_CENTS = 2_400;
    private static final long MILK_CENTS = 600;
    private static final long FALLBACK_CENTS = 2_500;
    private static final String CLOSED = "closed";

    /** A cup count guarded by the counter's own lock. */
    static final class CupCounter {
        private int cups;

        synchronized void add(int count) {
            cups += count;
        }

        synchronized int cups() {
            return cups;
        }
    }

    /** A flag that one thread writes and another reads; volatile makes the write visible. */
    static final class Door {
        private volatile boolean open = true;

        void close() {
            open = false;
        }

        boolean isOpen() {
            return open;
        }
    }

    /** Prices that many tills read at once and one manager changes. */
    static final class PriceList {
        private final ReadWriteLock lock = new ReentrantReadWriteLock();
        private final Map<String, Long> prices = new HashMap<>();

        long price(String drink) {
            lock.readLock().lock();
            try {
                return prices.getOrDefault(drink, 0L);
            } finally {
                lock.readLock().unlock();
            }
        }

        void set(String drink, long cents) {
            lock.writeLock().lock();
            try {
                prices.put(drink, cents);
            } finally {
                lock.writeLock().unlock();
            }
        }
    }

    /** Four threads sell cups at the same time, and every count stays exact. */
    static void tills() throws InterruptedException {
        CupCounter counter = new CupCounter();
        LongAdder cupsSold = new LongAdder();
        AtomicInteger orderNumbers = new AtomicInteger();
        AtomicBoolean freeCup = new AtomicBoolean();
        AtomicInteger freeCupWinners = new AtomicInteger();
        Runnable sellCups = () -> {
            if (freeCup.compareAndSet(false, true)) {
                freeCupWinners.incrementAndGet();
            }
            for (int i = 0; i < CUPS_PER_TILL; i++) {
                counter.add(1);
                cupsSold.increment();
                orderNumbers.incrementAndGet();
            }
        };
        for (Thread till : startTills(sellCups)) {
            till.join();
        }
        System.out.println("synchronized: " + counter.cups() + ", LongAdder: " + cupsSold.sum()
                + ", atomic: " + orderNumbers.get());
        System.out.println("free cup winners: " + freeCupWinners.get());
    }

    static List<Thread> startTills(Runnable work) {
        List<Thread> tills = new ArrayList<>();
        for (int t = 1; t <= TILLS; t++) {
            Thread till = new Thread(work, "till-" + t);
            tills.add(till);
            till.start();
        }
        return tills;
    }

    /** A greeter thread waits until it sees main close the door. */
    static void door() throws InterruptedException {
        Door door = new Door();
        Thread greeter = new Thread(() -> {
            while (door.isOpen()) {
                Thread.yield();
            }
        }, "greeter");
        greeter.start();
        door.close();
        greeter.join();
        System.out.println("greeter saw the door close and stopped: " + !greeter.isAlive());
    }

    static String brew(String drink) {
        return drink + " ready";
    }

    static void stampMaya(Map<String, Integer> stamps) {
        for (int i = 0; i < CUPS_PER_TILL; i++) {
            stamps.merge("Maya", 1, Integer::sum);
        }
    }

    static void shutDown(ExecutorService pool) throws InterruptedException {
        pool.shutdown();
        if (!pool.awaitTermination(WAIT_SECONDS, TimeUnit.SECONDS)) {
            pool.shutdownNow();
        }
    }

    /** A fixed pool runs tasks, and a Future carries each result back. */
    static void pool() throws InterruptedException, ExecutionException {
        ExecutorService pool = Executors.newFixedThreadPool(TILLS);
        try {
            Future<String> latte = pool.submit(() -> brew("latte"));
            System.out.println(latte.get());
            Map<String, Integer> stamps = new ConcurrentHashMap<>();
            List<Future<?>> tills = new ArrayList<>();
            for (int t = 0; t < TILLS; t++) {
                tills.add(pool.submit(() -> stampMaya(stamps)));
            }
            for (Future<?> till : tills) {
                till.get();
            }
            System.out.println("Maya's stamps: " + stamps.get("Maya"));
        } finally {
            shutDown(pool);
        }
    }

    /** The read-write lock guards prices; tryLock gives up on a busy grinder instead of waiting. */
    static void locks() throws InterruptedException {
        PriceList prices = new PriceList();
        prices.set("latte", 450);
        System.out.println("latte: " + prices.price("latte") + " cents");
        ReentrantLock grinder = new ReentrantLock();
        CountDownLatch held = new CountDownLatch(1);
        CountDownLatch finished = new CountDownLatch(1);
        Thread barista = new Thread(() -> holdGrinder(grinder, held, finished), "barista");
        barista.start();
        held.await();
        if (grinder.tryLock(WAIT_MS, TimeUnit.MILLISECONDS)) {
            try {
                System.out.println("grinding");
            } finally {
                grinder.unlock();
            }
        } else {
            System.out.println("grinder busy: try again later");
        }
        finished.countDown();
        barista.join();
    }

    static void holdGrinder(ReentrantLock grinder, CountDownLatch held, CountDownLatch finished) {
        grinder.lock();
        try {
            held.countDown();
            finished.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            grinder.unlock();
        }
    }

    /** A Semaphore lets two tills at a time use the espresso machines; a latch waits for all. */
    static void machines() throws InterruptedException {
        ExecutorService pool = Executors.newFixedThreadPool(TILLS);
        Semaphore machines = new Semaphore(MACHINES);
        CountDownLatch done = new CountDownLatch(TILLS);
        AtomicInteger inUse = new AtomicInteger();
        AtomicInteger mostInUse = new AtomicInteger();
        for (int t = 0; t < TILLS; t++) {
            pool.execute(() -> {
                try {
                    pullShot(machines, inUse, mostInUse);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                } finally {
                    done.countDown();
                }
            });
        }
        done.await();
        shutDown(pool);
        System.out.println("never more than " + MACHINES + " machines in use: "
                + (mostInUse.get() <= MACHINES));
    }

    static void pullShot(Semaphore machines, AtomicInteger inUse, AtomicInteger mostInUse)
            throws InterruptedException {
        machines.acquire();
        try {
            mostInUse.accumulateAndGet(inUse.incrementAndGet(), Math::max);
            Thread.sleep(SHOT_MS);
            inUse.decrementAndGet();
        } finally {
            machines.release();
        }
    }

    /** One barista takes tickets from a bounded queue until the closing ticket arrives. */
    static void pipeline() throws InterruptedException {
        BlockingQueue<String> tickets = new ArrayBlockingQueue<>(QUEUE_CAPACITY);
        List<String> made = new CopyOnWriteArrayList<>();
        Thread barista = new Thread(() -> makeDrinks(tickets, made), "barista");
        barista.start();
        for (String drink : List.of("latte", "mocha", "tea", "flat white")) {
            tickets.put(drink);
        }
        tickets.put(CLOSED);
        barista.join();
        System.out.println("made in order: " + made);
    }

    static void makeDrinks(BlockingQueue<String> tickets, List<String> made) {
        try {
            String ticket = tickets.take();
            while (!ticket.equals(CLOSED)) {
                made.add(ticket);
                ticket = tickets.take();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    /** Two quotes run at once and are added; a supplier too slow to answer gets a fallback. */
    static void futures() {
        CompletableFuture<Long> beans = CompletableFuture.supplyAsync(() -> BEANS_CENTS);
        CompletableFuture<Long> milk = CompletableFuture.supplyAsync(() -> MILK_CENTS);
        long restock = beans.thenCombine(milk, Long::sum).join();
        CompletableFuture<Long> slow = new CompletableFuture<>();
        long quote = slow.completeOnTimeout(FALLBACK_CENTS, WAIT_MS, TimeUnit.MILLISECONDS).join();
        System.out.println("restock: " + restock + " cents; slow supplier: " + quote + " cents");
    }

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        tills();
        door();
        pool();
        locks();
        machines();
        pipeline();
        futures();
    }
}
