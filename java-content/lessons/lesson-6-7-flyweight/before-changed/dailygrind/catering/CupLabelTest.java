package dailygrind.catering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cup labels")
class CupLabelTest {
    @Test
    @DisplayName("a catering cup is labeled with the drink and the guest")
    void cateringLabel() {
        CateringOrder order = new CateringOrder();
        order.add("Latte", "Ana");
        assertEquals("Latte (190 kcal) for Ana", order.cups().get(0).label());
    }

    @Test
    @DisplayName("a walk-in cup is labeled with the drink and the customer")
    void tillLabel() {
        assertEquals("Mocha (290 kcal) for Ben", new Till().ring("Mocha", "Ben").label());
    }
}
