package dailygrind.shop;

import java.util.List;

/** Filters the shop with a rule built in code, then with the same rule read from text. */
public class Main {
    public static void main(String[] args) {
        Shop shop =
                new Shop(
                        List.of(
                                new Product("Hand grinder", "Northside", 12_900, true),
                                new Product("Gooseneck kettle", "Kettle Co", 8_900, true),
                                new Product("Pour-over cone", "Northside", 2_400, true),
                                new Product("Travel mug", "Northside", 3_500, false)));

        Specification<Product> inCode = new PriceBelow(10_000).and(new BrandIs("Northside"));
        System.out.println("in code:   " + shop.namesMatching(inCode));

        Specification<Product> fromText = RuleParser.parse("price < 100 AND brand = \"Northside\"");
        System.out.println("from text: " + shop.namesMatching(fromText));
    }
}
