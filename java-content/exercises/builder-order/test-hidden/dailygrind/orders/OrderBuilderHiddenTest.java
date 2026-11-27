package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order.Builder, hidden cases")
class OrderBuilderHiddenTest {
    @Test
    @DisplayName("rejects a blank customer name as soon as the builder is made")
    void blankCustomer() {
        assertThrows(IllegalArgumentException.class, () -> Order.builder("  "));
    }

    @Test
    @DisplayName("rejects a missing customer name")
    void nullCustomer() {
        assertThrows(NullPointerException.class, () -> Order.builder(null));
    }

    @Test
    @DisplayName("keeps a table number from 1 to 20")
    void table() {
        Order order = Order.builder("Sam").item("Flat white", 400).table(20).build();

        assertEquals(20, order.table().getAsInt());
    }

    @Test
    @DisplayName("rejects table 0 and table 21 at the step")
    void tableOutOfRange() {
        Order.Builder builder = Order.builder("Sam");

        assertThrows(IllegalArgumentException.class, () -> builder.table(0));
        assertThrows(IllegalArgumentException.class, () -> builder.table(21));
    }

    @Test
    @DisplayName("rejects a table order with a pickup time, in either call order")
    void tableAndPickup() {
        Order.Builder tableFirst =
                Order.builder("Sam").item("Latte", 450).table(3).pickupAt(LocalTime.NOON);
        Order.Builder pickupFirst =
                Order.builder("Sam").item("Latte", 450).pickupAt(LocalTime.NOON).table(3);

        assertThrows(IllegalStateException.class, tableFirst::build);
        assertThrows(IllegalStateException.class, pickupFirst::build);
    }

    @Test
    @DisplayName("rejects a note longer than 80 characters")
    void longNote() {
        Order.Builder builder = Order.builder("Maya");

        assertThrows(IllegalArgumentException.class, () -> builder.note("x".repeat(81)));
    }

    @Test
    @DisplayName("leaves a built order unchanged when the builder adds more items")
    void builtOrderStaysTheSame() {
        Order.Builder builder = Order.builder("Maya").item("Latte", 450);
        Order first = builder.build();

        Order second = builder.item("Scone", 325).build();

        assertEquals(1, first.items().size());
        assertEquals(2, second.items().size());
    }

    @Test
    @DisplayName("hands out an item list that cannot be changed")
    void itemsCannotChange() {
        Order order = Order.builder("Maya").item("Latte", 450).build();

        assertThrows(
                UnsupportedOperationException.class,
                () -> order.items().add(new LineItem("Free cake", 0)));
    }
}
