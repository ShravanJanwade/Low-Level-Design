package lrucache;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/** Runs the cache through each part's main flow and prints what happens. */
public final class Main {
    private static final int THREADS = 4;
    private static final int PUTS_PER_THREAD = 1_000;
    private static final int SHARED_CAPACITY = 100;

    private Main() {}

    public static void main(String[] args) throws InterruptedException {
        leastRecentlyUsed();
        timeToLive();
        listenerAndThreads();
    }

    private static void leastRecentlyUsed() {
        System.out.println("Part 1: least recently used");
        LruCache<Integer, String> users = new LruCache<>(3);
        users.put(1, "Ana");
        users.put(2, "Ben");
        users.put(3, "Chen");
        System.out.println("put users 1, 2 and 3 into a cache of 3: " + users.keys());
        String name = users.get(1).orElse("missing");
        System.out.println("get(1) = " + name + ", and 1 moves to the front: " + users.keys());
        users.put(4, "Dee");
        System.out.println("put(4) evicts 2, the least recently used: " + users.keys());
        System.out.println("get(2) = " + users.get(2).orElse("missing"));
    }

    private static void timeToLive() {
        System.out.println();
        System.out.println("Part 2: time to live");
        DemoClock clock = new DemoClock();
        LruCache<Integer, String> users = new LruCache<>(3, clock);
        users.put(5, "Eve", Duration.ofMinutes(10));
        users.put(6, "Finn");
        System.out.println("put(5) for 10 minutes, put(6) with no limit: size = " + users.size());
        clock.advance(Duration.ofMinutes(9));
        System.out.println("9 minutes later, get(5) = " + users.get(5).orElse("missing"));
        clock.advance(Duration.ofMinutes(1));
        System.out.println("10 minutes later, size is still " + users.size());
        String expired = users.get(5).orElse("missing");
        System.out.println("get(5) = " + expired + ", and now size = " + users.size());
        users.put(7, "Gus", Duration.ofMinutes(5));
        clock.advance(Duration.ofMinutes(5));
        int purged = users.purgeExpired();
        System.out.println("put(7) for 5 minutes; 5 minutes later purgeExpired() = " + purged);
        System.out.println("keys = " + users.keys());
    }

    private static void listenerAndThreads() throws InterruptedException {
        System.out.println();
        System.out.println("Part 3: eviction listener and threads");
        DemoClock clock = new DemoClock();
        List<String> heard = new ArrayList<>();
        EvictionListener<Integer, String> recorder =
                (id, name, cause) -> heard.add(id + " " + name + " " + cause);
        LruCache<Integer, String> users = new LruCache<>(2, clock, recorder);
        users.put(1, "Ana", Duration.ofMinutes(1));
        users.put(2, "Ben");
        clock.advance(Duration.ofMinutes(1));
        users.put(3, "Chen");
        users.put(4, "Dee");
        System.out.println("put(1) for 1 minute and put(2); a minute later put(3) and put(4)");
        System.out.println("the listener heard: " + heard);

        AtomicInteger evictions = new AtomicInteger();
        EvictionListener<Integer, Integer> counter =
                (key, value, cause) -> evictions.incrementAndGet();
        LruCache<Integer, Integer> shared = new LruCache<>(SHARED_CAPACITY, clock, counter);
        List<Thread> writers = new ArrayList<>();
        for (int t = 0; t < THREADS; t++) {
            int first = t * PUTS_PER_THREAD;
            writers.add(new Thread(() -> putRange(shared, first, first + PUTS_PER_THREAD)));
        }
        writers.forEach(Thread::start);
        for (Thread writer : writers) {
            writer.join();
        }
        String setup = THREADS + " threads each put " + PUTS_PER_THREAD + " new keys";
        String result = "size = " + shared.size() + ", evictions heard = " + evictions.get();
        System.out.println(setup + " into a cache of " + SHARED_CAPACITY + ": " + result);
    }

    private static void putRange(LruCache<Integer, Integer> cache, int from, int to) {
        for (int key = from; key < to; key++) {
            cache.put(key, key);
        }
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
