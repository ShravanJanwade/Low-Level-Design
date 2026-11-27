package dailygrind.prices;

import java.util.Map;

/** Rings up three lattes straight from the supplier and counts the slow trips. */
public class Main {
    private static final int LATTES = 3;

    public static void main(String[] args) {
        SupplierPriceService supplier = new SupplierPriceService(Map.of("latte", 450L, "mocha", 480L));
        PriceService prices = supplier; // put your CachingPriceService in front of the supplier here

        for (int i = 0; i < LATTES; i++) {
            System.out.println("latte " + prices.priceCents("latte"));
        }
        System.out.println("supplier calls: " + supplier.calls());
    }
}
