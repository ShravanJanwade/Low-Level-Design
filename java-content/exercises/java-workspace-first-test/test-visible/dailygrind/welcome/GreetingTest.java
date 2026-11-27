package dailygrind.welcome;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Greeting")
class GreetingTest {
    private final Greeting greeting = new Greeting();

    @Test
    @DisplayName("says good morning at 8:00")
    void morningAtEight() {
        String text = greeting.forCustomer("Ana", LocalTime.of(8, 0));

        assertEquals("Good morning, Ana.", text);
    }

    @Test
    @DisplayName("says good morning at 11:30")
    void morningAtHalfPastEleven() {
        String text = greeting.forCustomer("Ana", LocalTime.of(11, 30));

        assertEquals("Good morning, Ana.", text);
    }

    @Test
    @DisplayName("says good afternoon at 15:00")
    void afternoonAtThree() {
        String text = greeting.forCustomer("Ana", LocalTime.of(15, 0));

        assertEquals("Good afternoon, Ana.", text);
    }
}
