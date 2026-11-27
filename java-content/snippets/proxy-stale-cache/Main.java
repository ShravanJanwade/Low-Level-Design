import java.util.HashMap;
import java.util.Map;

public class Main {
    interface PriceService {
        long priceCents(String item);
    }

    static final class Supplier implements PriceService {
        private final Map<String, Long> prices = new HashMap<>();
        private int calls;

        void setPrice(String item, long cents) {
            prices.put(item, cents);
        }

        public long priceCents(String item) {
            calls++;
            return prices.get(item);
        }
    }

    static final class CachingPrices implements PriceService {
        private final PriceService supplier;
        private final Map<String, Long> cache = new HashMap<>();

        CachingPrices(PriceService supplier) {
            this.supplier = supplier;
        }

        public long priceCents(String item) {
            return cache.computeIfAbsent(item, supplier::priceCents);
        }
    }

    public static void main(String[] args) {
        Supplier supplier = new Supplier();
        supplier.setPrice("latte", 450);
        PriceService prices = new CachingPrices(supplier);

        System.out.println(prices.priceCents("latte"));
        supplier.setPrice("latte", 500);
        System.out.println(prices.priceCents("latte"));
        System.out.println("supplier calls: " + supplier.calls);
    }
}
