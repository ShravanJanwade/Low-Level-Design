package dailygrind.money;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Money")
class MoneyTest {
    @Test
    @DisplayName("plus returns the sum")
    void plusReturnsSum() {
        assertEquals(525, new Money(450, "USD").plus(new Money(75, "USD")).cents());
    }

    @Test
    @DisplayName("plus leaves both amounts unchanged")
    void plusLeavesBothAmountsAlone() {
        Money latte = new Money(450, "USD");
        Money shot = new Money(75, "USD");
        latte.plus(shot);
        assertEquals(450, latte.cents());
        assertEquals(75, shot.cents());
    }

    @Test
    @DisplayName("a negative amount is rejected")
    void negativeAmountIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> new Money(-1, "USD"));
    }

    @Test
    @DisplayName("two amounts with the same cents and currency are equal")
    void equalAmountsAreEqual() {
        assertEquals(new Money(450, "USD"), new Money(450, "USD"));
    }
}
