package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order items")
class OrderTest {
    @Test
    @DisplayName("removing an item from the getItems list leaves the order unchanged")
    void removingFromGetItemsLeavesOrderAlone() {
        Order order = new Order("Ana", new ArrayList<>(List.of("latte", "croissant")));
        List<String> items = order.getItems();
        tryToChange(() -> items.remove("croissant"));
        assertEquals(List.of("latte", "croissant"), order.getItems());
    }

    @Test
    @DisplayName("addItem adds to the end of the order")
    void addItemAppends() {
        Order order = new Order("Ana", new ArrayList<>(List.of("latte")));
        order.addItem("muffin");
        assertEquals(List.of("latte", "muffin"), order.getItems());
    }

    @Test
    @DisplayName("itemCount counts every item")
    void itemCountCountsItems() {
        Order order = new Order("Ben", new ArrayList<>(List.of("tea", "scone", "jam")));
        assertEquals(3, order.itemCount());
    }

    /** Runs a change that may be refused: a read-only list is one correct fix. */
    private static void tryToChange(Runnable change) {
        try {
            change.run();
        } catch (UnsupportedOperationException refused) {
            // An unmodifiable list refusing the change is fine.
        }
    }
}
