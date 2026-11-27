package multilevelcache;

import java.util.List;
import java.util.Map;
import multilevelcache.cache.CacheLayer;
import multilevelcache.cache.MultiLevelCache;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteBack;
import multilevelcache.write.WritePolicy;
import multilevelcache.write.WriteThrough;

/** Runs parts 1 and 2: reads through two layers, then the same writes under write-through and write-back. */
public final class Main {
    public static void main(String[] args) {
        reads();
        writes("Write-through", new WriteThrough<>());
        writes("Write-back", new WriteBack<>());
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
