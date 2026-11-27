package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BackOffice")
class BackOfficeTest {
    @Test
    @DisplayName("reports the day's takings")
    void reportsTakings() {
        assertEquals("Takings: 1050 cents", new BackOffice(() -> 1050).dailyReport());
    }
}
