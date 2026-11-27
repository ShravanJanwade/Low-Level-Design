package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BackOffice")
class BackOfficeTest {
    @Test
    @DisplayName("reports the day's takings and order count")
    void reportsTakings() {
        TakingsReport day =
                new TakingsReport() {
                    @Override
                    public long takingsCents() {
                        return 1050;
                    }

                    @Override
                    public int orderCount() {
                        return 2;
                    }
                };
        assertEquals("Takings: 1050 cents from 2 orders", new BackOffice(day).dailyReport());
    }
}
