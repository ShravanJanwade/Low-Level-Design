package multilevelcache;

import java.util.List;
import java.util.Map;
import multilevelcache.cache.CacheLayer;
import multilevelcache.cache.MultiLevelCache;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.InMemoryStore;

/** Runs part 1: menu prices read through an L1 of two and an L2 of three, over a slow store. */
public final class Main {
    public static void main(String[] args) {
        InMemoryStore<String, String> store = new InMemoryStore<>(
                Map.of("latte", "$4.50", "mocha", "$5.00", "cortado", "$4.00", "chai", "$3.75"));
        CacheLayer<String, String> l1 = new CacheLayer<>("L1", 2, new LruEviction<>());
        CacheLayer<String, String> l2 = new CacheLayer<>("L2", 3, new LruEviction<>());
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(l1, l2), store);

        read(cache, store, "latte");
        read(cache, store, "latte");
        read(cache, store, "mocha");
        read(cache, store, "cortado");
        System.out.println("L1 has latte: " + l1.contains("latte") + ", L2 has latte: " + l2.contains("latte"));
        read(cache, store, "latte");
        System.out.println("L1 has latte again: " + l1.contains("latte"));
        read(cache, store, "flat white");
    }

    private static void read(MultiLevelCache<String, String> cache, InMemoryStore<String, String> store, String item) {
        String price = cache.get(item).orElse("not on the menu");
        System.out.println("get(" + item + ") = " + price + ", store loads so far: " + store.loads());
    }
}
