package dailygrind.catering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CateringOrder")
class CateringOrderTest {
    private final Product latte = new Product("latte", 450);
    private final Product mocha = new Product("mocha", 480);
    private final Box pastries =
            new Box("pastry tray", List.of(new Product("croissant", 325), new Product("muffin", 300)), List.of());
    private final CateringOrder order = new CateringOrder(List.of(latte, mocha), List.of(pastries));

    @Test
    @DisplayName("totals products on their own and in boxes")
    void totalsEverything() {
        assertEquals(1_555, order.totalCents());
    }

    @Test
    @DisplayName("counts every product, including the ones in boxes")
    void countsEverything() {
        assertEquals(4, order.itemCount());
    }

    @Test
    @DisplayName("a conference pack holds three meeting boxes")
    void boxesInsideBoxes() {
        Box meeting = new Box("meeting box", List.of(latte, mocha), List.of(pastries));
        Box pack = new Box("conference pack", List.of(), List.of(meeting, meeting, meeting));
        assertEquals(4_665, pack.totalCents());
        assertEquals(12, pack.itemCount());
    }
}
