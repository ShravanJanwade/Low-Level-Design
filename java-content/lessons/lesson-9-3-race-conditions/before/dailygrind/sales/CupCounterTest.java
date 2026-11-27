package dailygrind.sales;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cup counter")
class CupCounterTest {
    @Test
    @DisplayName("sales from both tills add up")
    void bothTillsCount() {
        CupCounter counter = new CupCounter();

        new FrontTill(counter).sellCoffee();
        new DriveThrough(counter).sellCoffee();

        assertEquals(2, counter.getCups());
    }
}
