package hitcounter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** Runs all three parts: four threads count hits on one shared counter, and a cap of three keys keeps memory bounded. */
public final class Main {
    private static final int THREADS = 4;
    private static final int HITS_PER_THREAD = 2_500;

    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock, 3);

        List<Thread> workers = new ArrayList<>();
        for (int i = 0; i < THREADS; i++) {
            Thread worker = new Thread(() -> {
                for (int hit = 0; hit < HITS_PER_THREAD; hit++) {
                    counter.hit("/search");
                }
            });
            workers.add(worker);
            worker.start();
        }
        for (Thread worker : workers) {
            worker.join();
        }
        System.out.println(THREADS + " threads, " + HITS_PER_THREAD + " hits each: /search " + counter.count("/search"));

        counter.hit("/login");
        counter.hit("/checkout");
        counter.hit("/search");
        counter.hit("/help");
        System.out.println("After /login, /checkout, /search and /help: " + counter.trackedKeys() + " keys remembered");
        System.out.println("/login (hit least recently) is forgotten: " + counter.count("/login"));
        System.out.println("/search keeps its count: " + counter.count("/search"));
        System.out.println("total still counts every hit: " + counter.total());
    }
}
