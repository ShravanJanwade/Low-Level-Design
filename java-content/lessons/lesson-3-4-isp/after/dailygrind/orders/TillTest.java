package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    @Test
    @DisplayName("passes each order to the store")
    void placesOrders() {
        List<String> placed = new ArrayList<>();
        new Till((drink, priceCents) -> placed.add(drink)).order("latte", 450);
        assertEquals(List.of("latte"), placed);
    }
}
