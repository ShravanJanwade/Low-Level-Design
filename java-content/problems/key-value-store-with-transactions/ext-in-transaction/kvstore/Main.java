package kvstore;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

/** Runs each part's main flow and prints what happens. */
public final class Main {
    private static final int THREADS = 4;
    private static final int TRANSACTIONS_PER_THREAD = 250;

    private Main() {}

    public static void main(String[] args) throws InterruptedException {
        basics();
        transactions();
        timeToLiveAndThreads();
    }

    private static void basics() {
        System.out.println("Part 1: get, set and delete");
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.set("ben", "2");
        System.out.println("set ana = 1 and ben = 2; get ana = " + show(store, "ana"));
        store.set("ana", "5");
        System.out.println("set ana = 5; get ana = " + show(store, "ana"));
        boolean deleted = store.delete("ben");
        System.out.println("delete ben = " + deleted + "; get ben = " + show(store, "ben"));
        System.out.println("delete ben again = " + store.delete("ben"));
    }

    private static void transactions() {
        System.out.println();
        System.out.println("Part 2: nested transactions");
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "10");
        store.begin();
        store.set("ana", "20");
        store.begin();
        store.set("ana", "30");
        System.out.println("set ana = 10; begin; set ana = 20; begin; set ana = 30");
        report(store, "inside both");
        store.rollback();
        report(store, "rollback the inner one");
        store.commit();
        report(store, "commit the outer one");
        store.begin();
        store.set("cy", "1");
        store.begin();
        store.set("cy", "2");
        store.commit();
        String cy = show(store, "cy");
        System.out.println("begin; set cy = 1; begin; set cy = 2; commit: cy = " + cy);
        store.rollback();
        System.out.println("rollback the outer one: cy = " + show(store, "cy"));
        try {
            store.rollback();
        } catch (NoTransactionException e) {
            System.out.println("rollback with nothing open: " + e.getMessage());
        }
    }

    private static void timeToLiveAndThreads() throws InterruptedException {
        System.out.println();
        System.out.println("Part 3: time to live and threads");
        DemoClock clock = new DemoClock();
        KeyValueStore store = new KeyValueStore(clock);
        store.set("session", "s-81", Duration.ofMinutes(30));
        clock.advance(Duration.ofMinutes(29));
        String session = show(store, "session");
        System.out.println("session set for 30 minutes; 29 minutes later: " + session);
        clock.advance(Duration.ofMinutes(1));
        System.out.println("30 minutes later: " + show(store, "session"));

        KeyValueStore counters = new KeyValueStore(clock);
        counters.set("visits", "0");
        List<Thread> workers = new ArrayList<>();
        for (int t = 0; t < THREADS; t++) {
            workers.add(new Thread(() -> addVisits(counters)));
        }
        workers.forEach(Thread::start);
        for (Thread worker : workers) {
            worker.join();
        }
        String runs = THREADS + " threads each ran " + TRANSACTIONS_PER_THREAD + " transactions";
        System.out.println(runs + " that add 1 to visits: visits = " + show(counters, "visits"));
    }

    /** Each transaction reads, adds 1 and writes; inTransaction always ends it, even on failure. */
    private static void addVisits(KeyValueStore store) {
        for (int i = 0; i < TRANSACTIONS_PER_THREAD; i++) {
            store.inTransaction(
                    s -> {
                        int visits = Integer.parseInt(s.get("visits").orElse("0"));
                        s.set("visits", String.valueOf(visits + 1));
                    });
        }
    }

    private static void report(KeyValueStore store, String step) {
        System.out.println(step + ": ana = " + show(store, "ana") + ", depth = " + store.depth());
    }

    private static String show(KeyValueStore store, String key) {
        return store.get(key).orElse("missing");
    }

    /** A clock the demo moves by hand, so the output is the same on every run. */
    private static final class DemoClock extends Clock {
        private volatile Instant now = Instant.parse("2026-01-05T09:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException("the demo clock runs on UTC");
        }
    }
}
