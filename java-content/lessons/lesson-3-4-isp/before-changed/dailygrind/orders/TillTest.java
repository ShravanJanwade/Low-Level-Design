package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    /** A fake store that records orders. The till calls one method; the fake must write four. */
    private static final class RecordingStore implements OrderStore {
        private final List<String> placed = new ArrayList<>();

        @Override
        public void place(String drink, long priceCents) {
            placed.add(drink);
        }

        @Override
        public List<String> waiting() {
            throw new UnsupportedOperationException("not used by the till");
        }

        @Override
        public long takingsCents() {
            throw new UnsupportedOperationException("not used by the till");
        }

        @Override
        public int orderCount() {
            throw new UnsupportedOperationException("not used by the till");
        }
    }

    @Test
    @DisplayName("passes each order to the store")
    void placesOrders() {
        RecordingStore store = new RecordingStore();
        new Till(store).order("latte", 450);
        assertEquals(List.of("latte"), store.placed);
    }
}
