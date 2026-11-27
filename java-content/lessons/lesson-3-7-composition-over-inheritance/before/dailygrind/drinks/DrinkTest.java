package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drink prices")
class DrinkTest {
    @Test
    @DisplayName("an oat latte costs 50 cents more than a latte")
    void oatLatte() {
        assertEquals(500, new OatLatte().priceCents());
    }

    @Test
    @DisplayName("iced drinks cost 30 cents more")
    void icedDrinks() {
        assertEquals(480, new IcedLatte().priceCents());
        assertEquals(530, new IcedOatLatte().priceCents());
        assertEquals(530, new IcedMocha().priceCents());
    }

    @Test
    @DisplayName("the label shows the name and the price")
    void label() {
        assertEquals("iced oat latte 530", new IcedOatLatte().label());
    }
}
