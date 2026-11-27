package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drink prices")
class DrinkTest {
    @Test
    @DisplayName("an oat latte costs 50 cents more than a latte")
    void oatLatte() {
        assertEquals(500, latte(Milk.OAT, Serving.HOT).priceCents());
    }

    @Test
    @DisplayName("iced drinks cost 30 cents more")
    void icedDrinks() {
        assertEquals(480, latte(Milk.DAIRY, Serving.ICED).priceCents());
        assertEquals(530, latte(Milk.OAT, Serving.ICED).priceCents());
        assertEquals(530, new Drink("mocha", 500, Milk.DAIRY, Serving.ICED).priceCents());
    }

    @Test
    @DisplayName("the label shows the name and the price")
    void label() {
        assertEquals("iced oat latte 530", latte(Milk.OAT, Serving.ICED).label());
    }

    private static Drink latte(Milk milk, Serving serving) {
        return new Drink("latte", 450, milk, serving);
    }
}
