package dailygrind.catering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Conference packs")
class ConferencePackTest {
    private final Box pastries = new Box("pastry tray", List.of(new Product("croissant", 325), new Product("muffin", 300)));
    private final Box meeting =
            new Box("meeting box", List.of(new Product("latte", 450), new Product("mocha", 480), pastries));

    @Test
    @DisplayName("a conference pack holds three meeting boxes")
    void boxesInsideBoxes() {
        Box pack = new Box("conference pack", List.of(meeting, meeting, meeting));
        assertEquals(4_665, pack.priceCents());
        assertEquals(12, pack.itemCount());
    }

    @Test
    @DisplayName("an order can mix a conference pack with single products")
    void orderWithAPack() {
        Box pack = new Box("conference pack", List.of(meeting, meeting, meeting));
        CateringOrder order = new CateringOrder(List.of(pack, new Product("latte", 450)));
        assertEquals(5_115, order.totalCents());
    }
}
