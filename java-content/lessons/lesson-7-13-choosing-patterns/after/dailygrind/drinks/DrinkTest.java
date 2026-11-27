package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drink prices and caffeine")
class DrinkTest {
    @Test
    @DisplayName("a latte costs 450 cents and has 130 mg of caffeine")
    void latte() {
        assertEquals(450, new Latte().priceCents());
        assertEquals(130, new Latte().caffeineMg());
    }

    @Test
    @DisplayName("a tea costs 300 cents and has 40 mg of caffeine")
    void tea() {
        assertEquals(300, new Tea().priceCents());
        assertEquals(40, new Tea().caffeineMg());
    }
}
