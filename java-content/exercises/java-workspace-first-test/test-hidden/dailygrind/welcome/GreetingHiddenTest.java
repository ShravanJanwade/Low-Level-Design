package dailygrind.welcome;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Greeting, hidden cases")
class GreetingHiddenTest {
    private final Greeting greeting = new Greeting();

    @Test
    @DisplayName("says good morning one minute before noon")
    void morningAtElevenFiftyNine() {
        assertEquals("Good morning, Ana.", greeting.forCustomer("Ana", LocalTime.of(11, 59)));
    }

    @Test
    @DisplayName("says good afternoon at exactly noon")
    void afternoonAtNoon() {
        assertEquals("Good afternoon, Ana.", greeting.forCustomer("Ana", LocalTime.of(12, 0)));
    }

    @Test
    @DisplayName("says good morning just after midnight")
    void morningAfterMidnight() {
        assertEquals("Good morning, Ana.", greeting.forCustomer("Ana", LocalTime.of(0, 5)));
    }

    @Test
    @DisplayName("greets each customer by the name it is given")
    void usesTheGivenName() {
        assertEquals("Good morning, Ben.", greeting.forCustomer("Ben", LocalTime.of(9, 15)));
    }
}
