package dailygrind.prices;

import java.util.Map;

/** Asks for three prices through the caching proxy and counts the trips that reach the supplier. */
public class Main {
    public static void main(String[] args) {
        SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L, "mocha", 480L));
        PriceService prices = new CachingPriceService(supplier);

        System.out.println("latte " + prices.priceCents("latte"));
        System.out.println("latte " + prices.priceCents("latte"));
        System.out.println("mocha " + prices.priceCents("mocha"));
        System.out.println("supplier calls: " + supplier.calls());
    }
}
