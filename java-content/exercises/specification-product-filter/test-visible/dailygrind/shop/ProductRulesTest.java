package dailygrind.shop;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Product rules")
class ProductRulesTest {
    private static final Product GRINDER = new Product("Hand grinder", "Northside", 12_900, true);
    private static final Product KETTLE = new Product("Gooseneck kettle", "Kettle Co", 8_900, true);
    private static final Product CONE = new Product("Pour-over cone", "Northside", 2_400, true);
    private static final Product MUG = new Product("Travel mug", "Northside", 3_500, false);

    private final Shop shop = new Shop(List.of(GRINDER, KETTLE, CONE, MUG));

    @Test
    @DisplayName("PriceBelow accepts a price under the limit and rejects one at the limit")
    void priceBelow() {
        assertTrue(new PriceBelow(2_500).isSatisfiedBy(CONE));
        assertFalse(new PriceBelow(2_400).isSatisfiedBy(CONE));
    }

    @Test
    @DisplayName("BrandIs matches the brand, ignoring capitals")
    void brandIs() {
        assertTrue(new BrandIs("northside").isSatisfiedBy(CONE));
        assertFalse(new BrandIs("Northside").isSatisfiedBy(KETTLE));
    }

    @Test
    @DisplayName("and needs both rules")
    void andNeedsBoth() {
        Specification<Product> rule = new BrandIs("Northside").and(new InStock());
        assertTrue(rule.isSatisfiedBy(CONE));
        assertFalse(rule.isSatisfiedBy(MUG));
        assertFalse(rule.isSatisfiedBy(KETTLE));
    }

    @Test
    @DisplayName("or needs either rule")
    void orNeedsEither() {
        Specification<Product> rule = new BrandIs("Kettle Co").or(new PriceBelow(3_000));
        assertTrue(rule.isSatisfiedBy(KETTLE));
        assertTrue(rule.isSatisfiedBy(CONE));
        assertFalse(rule.isSatisfiedBy(GRINDER));
    }

    @Test
    @DisplayName("not flips a rule")
    void notFlips() {
        Specification<Product> rule = new InStock().not();
        assertTrue(rule.isSatisfiedBy(MUG));
        assertFalse(rule.isSatisfiedBy(CONE));
    }

    @Test
    @DisplayName("the shop finds Northside products under $100 with a rule built in code")
    void composedInCode() {
        Specification<Product> rule = new PriceBelow(10_000).and(new BrandIs("Northside"));
        assertEquals(List.of("Pour-over cone", "Travel mug"), shop.namesMatching(rule));
    }

    @Test
    @DisplayName("the text rule 'price < 100 AND brand = Northside' finds the same products")
    void composedFromText() {
        Specification<Product> rule = RuleParser.parse("price < 100 AND brand = \"Northside\"");
        assertEquals(List.of("Pour-over cone", "Travel mug"), shop.namesMatching(rule));
    }
}
