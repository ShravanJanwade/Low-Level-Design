package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order numbers")
class OrderNumbersTest {
    @Test
    @DisplayName("the first order gets number 1")
    void firstNumber() {
        assertEquals(1, new OrderNumbers().next());
    }

    @Test
    @DisplayName("each order gets the next number")
    void numbersGoUp() {
        OrderNumbers numbers = new OrderNumbers();
        numbers.next();
        numbers.next();

        assertEquals(3, numbers.next());
    }
}
