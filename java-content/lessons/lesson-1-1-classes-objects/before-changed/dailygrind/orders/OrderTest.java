package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Ticket numbers")
class OrderTest {
    @BeforeEach
    void startTheDay() {
        Order.resetTickets(); // without this, numbers leak from one test into the next
    }

    @Test
    @DisplayName("the first order of the day gets ticket 1")
    void firstTicket() {
        assertEquals(1, new Register("Downtown").take("latte").ticket());
    }

    @Test
    @DisplayName("each order gets the next ticket")
    void nextTicket() {
        Register register = new Register("Downtown");
        register.take("latte");
        assertEquals(2, register.take("mocha").ticket());
    }

    @Test
    @DisplayName("each café numbers its own tickets")
    void cafesCountSeparately() {
        Register downtown = new Register("Downtown");
        downtown.take("latte");
        downtown.take("mocha");
        assertEquals(1, new Register("Uptown").take("flat white").ticket());
    }
}
