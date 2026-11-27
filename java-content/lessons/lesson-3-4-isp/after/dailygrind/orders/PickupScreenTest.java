package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PickupScreen")
class PickupScreenTest {
    @Test
    @DisplayName("lists the drinks that are waiting")
    void listsWaiting() {
        assertEquals("Waiting: latte, mocha", new PickupScreen(() -> List.of("latte", "mocha")).render());
    }
}
