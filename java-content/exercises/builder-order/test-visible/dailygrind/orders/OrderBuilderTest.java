package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order.Builder")
class OrderBuilderTest {
    @Test
    @DisplayName("keeps the customer and the items in the order they were added")
    void customerAndItems() {
        Order order = Order.builder("Maya").item("Latte", 450).item("Scone", 325).build();

        assertEquals("Maya", order.customer());
        assertEquals(
                List.of(new LineItem("Latte", 450), new LineItem("Scone", 325)), order.items());
    }

    @Test
    @DisplayName("adds up the price of every item")
    void total() {
        Order order = Order.builder("Maya").item("Latte", 450).item("Scone", 325).build();

        assertEquals(775, order.totalCents());
    }

    @Test
    @DisplayName("defaults to takeaway as soon as possible, with no note")
    void defaults() {
        Order order = Order.builder("Sam").item("Flat white", 400).build();

        assertTrue(order.pickupTime().isEmpty(), "no pickup time means as soon as possible");
        assertTrue(order.table().isEmpty(), "no table means takeaway");
        assertEquals("", order.note());
    }

    @Test
    @DisplayName("keeps a pickup time and a note")
    void pickupAndNote() {
        Order order =
                Order.builder("Maya")
                        .item("Latte", 450)
                        .pickupAt(LocalTime.of(8, 30))
                        .note("Oat milk, please")
                        .build();

        assertEquals(LocalTime.of(8, 30), order.pickupTime().orElseThrow());
        assertEquals("Oat milk, please", order.note());
    }

    @Test
    @DisplayName("rejects an order with no items when build() is called")
    void noItems() {
        Order.Builder empty = Order.builder("Lee");

        assertThrows(IllegalStateException.class, empty::build);
    }

    @Test
    @DisplayName("returns the same builder from every step, so calls chain")
    void stepsReturnTheBuilder() {
        Order.Builder builder = Order.builder("Maya");

        assertSame(builder, builder.item("Latte", 450));
        assertSame(builder, builder.pickupAt(LocalTime.of(9, 0)));
        assertSame(builder, builder.note("Extra hot"));
    }
}
