package dailygrind.counter;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Pins what the till and the phone screen do today, odd results included. */
@DisplayName("What the till does today")
class TillCharacterizationTest {
    private final Till till = new Till();
    private final PhoneOrders phone = new PhoneOrders();

    @Test
    @DisplayName("an oat latte and an espresso cost 777 cents with tax")
    void oatLatteAndEspresso() {
        assertEquals(777, till.total(List.of("LATTE+OAT", "ESPRESSO"), false));
    }

    @Test
    @DisplayName("members get 10% off three drinks, and the tax rounds down")
    void memberDiscount() {
        assertEquals(1020, till.total(List.of("LATTE", "LATTE", "ESPRESSO"), true));
    }

    @Test
    @DisplayName("members with two drinks pay full price")
    void twoDrinksNoDiscount() {
        assertEquals(702, till.total(List.of("LATTE", "ESPRESSO"), true));
    }

    @Test
    @DisplayName("a drink the till does not know costs 300 cents before tax")
    void unknownDrink() {
        assertEquals(324, till.total(List.of("CHAI"), false));
    }

    @Test
    @DisplayName("the phone screen quotes the same total as the till")
    void phoneQuote() {
        assertEquals("2 drinks, 777 cents", phone.quote(List.of("LATTE+OAT", "ESPRESSO"), false));
    }
}
