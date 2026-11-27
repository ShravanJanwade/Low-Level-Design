package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drink prices and caffeine")
class DrinkTest {
    @Test
    @DisplayName("a latte costs 450 cents and has 130 mg of caffeine")
    void latte() {
        assertEquals(450L, new Latte().accept(new PriceVisitor()));
        assertEquals(130, new Latte().accept(new CaffeineVisitor()));
    }

    @Test
    @DisplayName("a tea costs 300 cents and has 40 mg of caffeine")
    void tea() {
        assertEquals(300L, new Tea().accept(new PriceVisitor()));
        assertEquals(40, new Tea().accept(new CaffeineVisitor()));
    }

    @Test
    @DisplayName("a cold brew costs 425 cents and has 200 mg of caffeine")
    void coldBrew() {
        assertEquals(425L, new ColdBrew().accept(new PriceVisitor()));
        assertEquals(200, new ColdBrew().accept(new CaffeineVisitor()));
    }
}
