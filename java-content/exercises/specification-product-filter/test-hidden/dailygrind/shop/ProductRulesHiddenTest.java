package dailygrind.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Product rules, more cases")
class ProductRulesHiddenTest {
    private final Shop shop =
            new Shop(
                    List.of(
                            new Product("Hand grinder", "Northside", 12_900, true),
                            new Product("Gooseneck kettle", "Kettle Co", 8_900, true),
                            new Product("Milk jug", "Kettle Co", 1_900, true),
                            new Product("Pour-over cone", "Northside", 2_400, true)));

    @Test
    @DisplayName("in a text rule, AND is applied before OR")
    void andBeforeOr() {
        Specification<Product> rule = RuleParser.parse("brand = \"Northside\" OR brand = \"Kettle Co\" AND price < 50");
        assertEquals(List.of("Hand grinder", "Milk jug", "Pour-over cone"), shop.namesMatching(rule));
    }

    @Test
    @DisplayName("NOT in a text rule flips the comparison after it")
    void notInText() {
        Specification<Product> rule = RuleParser.parse("NOT brand = \"Northside\"");
        assertEquals(List.of("Gooseneck kettle", "Milk jug"), shop.namesMatching(rule));
    }

    @Test
    @DisplayName("combining rules leaves the original rules unchanged")
    void rulesStayUnchanged() {
        Specification<Product> cheap = new PriceBelow(3_000);
        cheap.and(new BrandIs("Kettle Co"));
        cheap.not();
        assertEquals(List.of("Milk jug", "Pour-over cone"), shop.namesMatching(cheap));
    }

    @Test
    @DisplayName("not applied twice gives back the original answer")
    void doubleNot() {
        Specification<Product> rule = new BrandIs("Northside").not().not();
        assertTrue(rule.isSatisfiedBy(new Product("Scale", "Northside", 4_500, true)));
    }
}
