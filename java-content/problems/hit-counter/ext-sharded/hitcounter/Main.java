package hitcounter;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/** The sharding extension: eight threads hit eight endpoints, spread across four independently locked shards. */
public final class Main {
    private static final int THREADS = 8;
    private static final int HITS_PER_THREAD = 1_000;

    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        ShardedHitCounter<String> counter = new ShardedHitCounter<>(clock, 4, 1_000);

        List<Thread> workers = new ArrayList<>();
        for (int i = 0; i < THREADS; i++) {
            String endpoint = "/api/" + i;
            Thread worker = new Thread(() -> {
                for (int hit = 0; hit < HITS_PER_THREAD; hit++) {
                    counter.hit(endpoint);
                }
            });
            workers.add(worker);
            worker.start();
        }
        for (Thread worker : workers) {
            worker.join();
        }
        System.out.println("/api/3: " + counter.count("/api/3") + ", total: " + counter.total());
    }
}
