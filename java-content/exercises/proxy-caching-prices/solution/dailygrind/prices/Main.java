package dailygrind.prices;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Map;

/** Rings up three lattes through the caching proxy: one slow trip, then two answers from the cache. */
public class Main {
    private static final int LATTES = 3;

    public static void main(String[] args) {
        SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L, "mocha", 480L));
        Clock clock = Clock.fixed(Instant.parse("2026-03-02T07:00:00Z"), ZoneOffset.UTC);
        PriceService prices = new CachingPriceService(supplier, clock, Duration.ofMinutes(10));

        for (int i = 0; i < LATTES; i++) {
            System.out.println("latte " + prices.priceCents("latte"));
        }
        System.out.println("supplier calls: " + supplier.calls());
    }
}
