package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Ticket numbers")
class TillTest {
    @Test
    @DisplayName("the first order of the day gets ticket 1")
    void firstTicket() {
        assertEquals(1, new Till("Downtown").take("latte").ticket());
    }

    @Test
    @DisplayName("each order gets the next ticket")
    void nextTicket() {
        Till till = new Till("Downtown");
        till.take("latte");
        assertEquals(2, till.take("mocha").ticket());
    }

    @Test
    @DisplayName("each café numbers its own tickets")
    void cafesCountSeparately() {
        Till downtown = new Till("Downtown");
        downtown.take("latte");
        downtown.take("mocha");
        assertEquals(1, new Till("Uptown").take("flat white").ticket());
    }
}
