package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order items, hidden cases")
class OrderHiddenTest {
    @Test
    @DisplayName("clearing the getItems list leaves the order unchanged")
    void clearingGetItemsLeavesOrderAlone() {
        Order order = new Order("Ana", new ArrayList<>(List.of("latte", "croissant")));
        List<String> items = order.getItems();
        tryToChange(items::clear);
        assertEquals(List.of("latte", "croissant"), order.getItems());
    }

    @Test
    @DisplayName("sorting the getItems list does not reorder the receipt")
    void sortingGetItemsLeavesOrderAlone() {
        Order order = new Order("Ana", new ArrayList<>(List.of("tea", "cake")));
        List<String> items = order.getItems();
        tryToChange(() -> items.sort(null));
        assertEquals(List.of("tea", "cake"), order.getItems());
    }

    @Test
    @DisplayName("changing the caller's list after construction leaves the order unchanged")
    void callerChangesDoNotReachTheOrder() {
        List<String> basket = new ArrayList<>(List.of("latte"));
        Order order = new Order("Ana", basket);
        basket.clear();
        assertEquals(List.of("latte"), order.getItems());
    }

    @Test
    @DisplayName("two orders built from the same list stay independent")
    void ordersFromOneListStayIndependent() {
        List<String> usual = new ArrayList<>(List.of("flat white"));
        Order monday = new Order("Ana", usual);
        Order tuesday = new Order("Ana", usual);
        tuesday.addItem("muffin");
        assertEquals(List.of("flat white"), monday.getItems());
    }

    @Test
    @DisplayName("an order built from List.of can still take more items")
    void orderFromListOfAcceptsItems() {
        Order order = new Order("Cai", List.of("espresso"));
        order.addItem("biscotti");
        assertEquals(List.of("espresso", "biscotti"), order.getItems());
    }

    @Test
    @DisplayName("getItems shows items added after an earlier call")
    void getItemsShowsLaterItems() {
        Order order = new Order("Ana", new ArrayList<>(List.of("latte")));
        order.getItems();
        order.addItem("muffin");
        assertEquals(List.of("latte", "muffin"), order.getItems());
    }

    @Test
    @DisplayName("a missing item list is rejected")
    void missingListIsRejected() {
        assertThrows(NullPointerException.class, () -> new Order("Ana", null));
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
