package multilevelcache;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import multilevelcache.cache.CacheLayer;
import multilevelcache.cache.CacheStats;
import multilevelcache.cache.MultiLevelCache;
import multilevelcache.eviction.LfuEviction;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteBack;
import multilevelcache.write.WritePolicy;
import multilevelcache.write.WriteThrough;

/** Runs every part, then an L1 that evicts by frequency: a new EvictionPolicy, with no change to the cache. */
public final class Main {
    private static final int READERS = 4;
    private static final int READS_EACH = 400;
    private static final int PRODUCTS = 10;

    public static void main(String[] args) throws InterruptedException {
        reads();
        writes("Write-through", new WriteThrough<>());
        writes("Write-back", new WriteBack<>());
        readersAtOnce();
        frequentlyUsed();
    }

    /** Under LFU, a popular item survives a burst of one-off reads that LRU would let push it out. */
    private static void frequentlyUsed() {
        InMemoryStore<String, String> store = menu();
        CacheLayer<String, String> l1 = new CacheLayer<>("L1", 2, new LfuEviction<>());
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(l1), store, new WriteThrough<>());
        for (int i = 0; i < 3; i++) {
            cache.get("latte");
        }
        cache.get("mocha");
        cache.get("cortado");
        System.out.println("LFU L1 after latte x3, mocha, cortado: latte kept " + l1.contains("latte")
                + ", mocha kept " + l1.contains("mocha") + ", cortado kept " + l1.contains("cortado"));
    }

    private static void reads() {
        InMemoryStore<String, String> store = menu();
        CacheLayer<String, String> l1 = new CacheLayer<>("L1", 2, new LruEviction<>());
        CacheLayer<String, String> l2 = new CacheLayer<>("L2", 3, new LruEviction<>());
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(l1, l2), store, new WriteThrough<>());

        read(cache, store, "latte");
        read(cache, store, "latte");
        read(cache, store, "mocha");
        read(cache, store, "cortado");
        System.out.println("L1 has latte: " + l1.contains("latte") + ", L2 has latte: " + l2.contains("latte"));
        read(cache, store, "latte");
        read(cache, store, "flat white");
        System.out.println(describe(cache.stats()));
    }

    /** Three price changes through an L1 of one and an L2 of two, so the third write pushes latte out of L2. */
    private static void writes(String name, WritePolicy<String, String> policy) {
        InMemoryStore<String, String> store = menu();
        CacheLayer<String, String> l1 = new CacheLayer<>("L1", 1, new LruEviction<>());
        CacheLayer<String, String> l2 = new CacheLayer<>("L2", 2, new LruEviction<>());
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(l1, l2), store, policy);

        cache.put("latte", "$4.75");
        System.out.println(name + ": after put(latte, $4.75) the store has latte at " + priceOf(store, "latte"));
        cache.put("mocha", "$5.25");
        cache.put("chai", "$3.95");
        System.out.println(name + ": once L2 has evicted latte, the store has it at " + priceOf(store, "latte")
                + " and mocha at " + priceOf(store, "mocha"));
        cache.flush();
        System.out.println(name + ": after flush the store has mocha at " + priceOf(store, "mocha")
                + "; saves in all: " + store.saves());
    }

    /** Four threads read ten products over and over: each product is loaded from the store exactly once. */
    private static void readersAtOnce() throws InterruptedException {
        Map<String, String> catalog = new HashMap<>();
        for (int i = 0; i < PRODUCTS; i++) {
            catalog.put("product-" + i, "$" + (i + 1) + ".00");
        }
        InMemoryStore<String, String> store = new InMemoryStore<>(catalog);
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(
                List.of(new CacheLayer<>("L1", 16, new LruEviction<>()), new CacheLayer<>("L2", 32, new LruEviction<>())),
                store, new WriteThrough<>());
        List<Thread> readers = new ArrayList<>();
        for (int r = 0; r < READERS; r++) {
            Thread reader = new Thread(() -> {
                for (int i = 0; i < READS_EACH; i++) {
                    cache.get("product-" + (i % PRODUCTS));
                }
            }, "reader-" + r);
            readers.add(reader);
            reader.start();
        }
        for (Thread reader : readers) {
            reader.join();
        }
        System.out.println(READERS + " threads, " + READS_EACH + " reads each: " + describe(cache.stats())
                + "; the store was asked " + store.loads() + " times");
    }

    private static String describe(CacheStats stats) {
        return stats.requests() + " reads, hits " + stats.hitsByLayer() + ", store loads " + stats.storeLoads()
                + ", hit ratio " + String.format(Locale.ROOT, "%.1f%%", stats.hitRatio() * 100);
    }

    private static InMemoryStore<String, String> menu() {
        return new InMemoryStore<>(Map.of("latte", "$4.50", "mocha", "$5.00", "cortado", "$4.00", "chai", "$3.75"));
    }

    private static String priceOf(InMemoryStore<String, String> store, String item) {
        return store.peek(item).orElse("nothing");
    }

    private static void read(MultiLevelCache<String, String> cache, InMemoryStore<String, String> store, String item) {
        String price = cache.get(item).orElse("not on the menu");
        System.out.println("get(" + item + ") = " + price + ", store loads so far: " + store.loads());
    }
}
