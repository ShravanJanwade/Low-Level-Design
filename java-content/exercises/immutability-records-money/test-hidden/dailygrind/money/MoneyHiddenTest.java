package dailygrind.money;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Money, hidden cases")
class MoneyHiddenTest {
    @Test
    @DisplayName("adding an amount in another currency is rejected")
    void otherCurrencyIsRejected() {
        Money dollars = new Money(450, "USD");
        Money euros = new Money(100, "EUR");
        assertThrows(IllegalArgumentException.class, () -> dollars.plus(euros));
    }

    @Test
    @DisplayName("a currency that is not three capital letters is rejected")
    void badCurrencyIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> new Money(100, "usd"));
        assertThrows(IllegalArgumentException.class, () -> new Money(100, "US"));
        assertThrows(IllegalArgumentException.class, () -> new Money(100, "EURO"));
    }

    @Test
    @DisplayName("a missing currency is rejected")
    void missingCurrencyIsRejected() {
        assertThrows(NullPointerException.class, () -> new Money(100, null));
    }

    @Test
    @DisplayName("zero is a valid amount")
    void zeroIsValid() {
        assertEquals(0, new Money(0, "USD").cents());
    }

    @Test
    @DisplayName("equal amounts have equal hash codes")
    void equalAmountsHaveEqualHashCodes() {
        assertEquals(new Money(450, "USD").hashCode(), new Money(450, "USD").hashCode());
    }

    @Test
    @DisplayName("the same cents in different currencies are not equal")
    void differentCurrenciesAreNotEqual() {
        assertNotEquals(new Money(450, "USD"), new Money(450, "EUR"));
    }

    @Test
    @DisplayName("the menu price stays the same after a customer adds an extra shot")
    void menuPriceStaysTheSame() {
        Menu menu = new Menu();
        menu.setPrice("Latte", new Money(450, "USD"));
        menu.priceOf("Latte").orElseThrow().plus(new Money(75, "USD"));
        assertEquals(new Money(450, "USD"), menu.priceOf("Latte").orElseThrow());
    }
}
