package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PickupScreen")
class PickupScreenTest {
    /** A fake store with two orders waiting. The screen calls one method; the fake must write four. */
    private static final class TwoWaiting implements OrderStore {
        @Override
        public void place(String drink, long priceCents) {
            throw new UnsupportedOperationException("not used by the screen");
        }

        @Override
        public List<String> waiting() {
            return List.of("latte", "mocha");
        }

        @Override
        public long takingsCents() {
            throw new UnsupportedOperationException("not used by the screen");
        }

        @Override
        public int orderCount() {
            throw new UnsupportedOperationException("not used by the screen");
        }
    }

    @Test
    @DisplayName("lists the drinks that are waiting")
    void listsWaiting() {
        assertEquals("Waiting: latte, mocha", new PickupScreen(new TwoWaiting()).render());
    }
}
