package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderService.placeOrder, hidden cases")
class OrderServiceHiddenTest {
    @Test
    @DisplayName("a declined card puts the stock back and stops before the kitchen")
    void declinedCard() {
        RecordingCafe cafe = new RecordingCafe(true, false);
        assertEquals(OrderResult.PAYMENT_DECLINED, cafe.service().placeOrder("Ana", "latte", 450));
        assertEquals(List.of("reserve latte", "charge Ana 450", "release latte"), cafe.calls());
    }

    @Test
    @DisplayName("the price and names pass through unchanged")
    void passesValuesThrough() {
        RecordingCafe cafe = new RecordingCafe(true, true);
        cafe.service().placeOrder("Ben", "mocha", 500);
        assertEquals(
                List.of("reserve mocha", "charge Ben 500", "queue mocha for Ben", "notify Ben about mocha"),
                cafe.calls());
    }

    @Test
    @DisplayName("a declined card leaves the portion for the next customer")
    void releasedPortionCanBeSoldAgain() {
        StockRoom stock = new StockRoom(Map.of("latte", 1));
        List<String> kitchen = new ArrayList<>();
        OrderService declining = new OrderService(stock, (customer, cents) -> false, (d, c) -> kitchen.add(d), (c, d) -> { });
        OrderService approving = new OrderService(stock, (customer, cents) -> true, (d, c) -> kitchen.add(d), (c, d) -> { });
        assertEquals(OrderResult.PAYMENT_DECLINED, declining.placeOrder("Ana", "latte", 450));
        assertEquals(OrderResult.PLACED, approving.placeOrder("Ben", "latte", 450));
        assertEquals(List.of("latte"), kitchen);
    }

    @Test
    @DisplayName("an OrderService needs every collaborator")
    void needsEveryCollaborator() {
        RecordingCafe cafe = new RecordingCafe(true, true);
        assertThrows(NullPointerException.class, () -> new OrderService(null, cafe, cafe, cafe));
    }

    private static final class RecordingCafe implements Inventory, PaymentGateway, Kitchen, Notifier {
        private final List<String> calls = new ArrayList<>();
        private final boolean inStock;
        private final boolean cardApproved;

        RecordingCafe(boolean inStock, boolean cardApproved) {
            this.inStock = inStock;
            this.cardApproved = cardApproved;
        }

        OrderService service() {
            return new OrderService(this, this, this, this);
        }

        List<String> calls() {
            return calls;
        }

        @Override
        public boolean reserve(String drink) {
            calls.add("reserve " + drink);
            return inStock;
        }

        @Override
        public void release(String drink) {
            calls.add("release " + drink);
        }

        @Override
        public boolean charge(String customer, long cents) {
            calls.add("charge " + customer + " " + cents);
            return cardApproved;
        }

        @Override
        public void queue(String drink, String customer) {
            calls.add("queue " + drink + " for " + customer);
        }

        @Override
        public void orderPlaced(String customer, String drink) {
            calls.add("notify " + customer + " about " + drink);
        }
    }
}
