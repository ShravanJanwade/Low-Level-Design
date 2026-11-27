package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BackOffice")
class BackOfficeTest {
    /** A fake store with a fixed day's takings. The report calls one method; the fake must write three. */
    private static final class FixedTakings implements OrderStore {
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
    }

    @Test
    @DisplayName("reports the day's takings")
    void reportsTakings() {
        assertEquals("Takings: 1050 cents", new BackOffice(new FixedTakings()).dailyReport());
    }
}
