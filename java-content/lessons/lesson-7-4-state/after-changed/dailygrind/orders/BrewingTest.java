package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Brewing")
class BrewingTest {
    @Test
    @DisplayName("a bump finishes the drink")
    void bumpMakesItReady() {
        assertInstanceOf(Ready.class, new Brewing().bump());
    }

    @Test
    @DisplayName("a brewing order cannot be cancelled")
    void cannotCancel() {
        assertThrows(IllegalStateException.class, () -> new Brewing().cancel());
    }
}
