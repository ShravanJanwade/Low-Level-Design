package dailygrind.ordering;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderService.placeOrder")
class OrderServiceTest {
    @Test
    @DisplayName("a successful order sends reserve, charge, queue and notify, in that order")
    void successfulOrder() {
        RecordingCafe cafe = new RecordingCafe(true, true);
        assertEquals(OrderResult.PLACED, cafe.service().placeOrder("Ana", "latte", 450));
        assertEquals(
                List.of("reserve latte", "charge Ana 450", "queue latte for Ana", "notify Ana about latte"),
                cafe.calls());
    }

    @Test
    @DisplayName("a sold-out drink stops right after reserve")
    void soldOut() {
        RecordingCafe cafe = new RecordingCafe(false, true);
        assertEquals(OrderResult.OUT_OF_STOCK, cafe.service().placeOrder("Ana", "latte", 450));
        assertEquals(List.of("reserve latte"), cafe.calls());
    }

    /** One fake for all four collaborators. It logs every call, so a test can compare the log with the diagram. */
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
