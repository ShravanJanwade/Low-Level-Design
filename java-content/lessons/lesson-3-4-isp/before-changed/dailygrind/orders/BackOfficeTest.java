package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BackOffice")
class BackOfficeTest {
    /** A fake store with a fixed day. The report calls two methods; the fake must write four. */
    private static final class FixedDay implements OrderStore {
        @Override
        public void place(String drink, long priceCents) {
            throw new UnsupportedOperationException("not used by the report");
        }

        @Override
        public List<String> waiting() {
            throw new UnsupportedOperationException("not used by the report");
        }

        @Override
        public long takingsCents() {
            return 1050;
        }

        @Override
        public int orderCount() {
            return 2;
        }
    }

    @Test
    @DisplayName("reports the day's takings and order count")
    void reportsTakings() {
        assertEquals("Takings: 1050 cents from 2 orders", new BackOffice(new FixedDay()).dailyReport());
    }
}
