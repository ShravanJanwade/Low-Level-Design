package dailygrind.serving;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class DeliveryKitTest {
    @Test
    @DisplayName("serves a delivery drink in a sealed cup with a tamper-proof seal")
    void delivery() {
        assertEquals("Latte in a sealed delivery cup, with a tamper-proof seal", new Barista(new DeliveryKit()).serve("Latte"));
    }
}
