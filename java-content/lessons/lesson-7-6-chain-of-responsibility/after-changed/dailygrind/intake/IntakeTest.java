package dailygrind.intake;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order intake")
class IntakeTest {
    private static final Set<String> SOLD_OUT = Set.of("croissant");

    @Test
    @DisplayName("the app sends a normal order to the kitchen")
    void appAcceptsAnOrder() {
        assertEquals("#1 sent to the kitchen", IntakeChains.mobile(SOLD_OUT).handle(new Order(1, List.of("latte"))));
    }

    @Test
    @DisplayName("the app rejects more than six items")
    void appLimitsTheSize() {
        Order order = new Order(1, Collections.nCopies(7, "latte"));
        assertEquals("#1 rejected: more than 6 items", IntakeChains.mobile(SOLD_OUT).handle(order));
    }

    @Test
    @DisplayName("both channels reject a sold-out item")
    void bothRejectSoldOutItems() {
        Order order = new Order(1, List.of("latte", "croissant"));
        assertEquals("#1 rejected: croissant is sold out", IntakeChains.mobile(SOLD_OUT).handle(order));
        assertEquals("#1 rejected: croissant is sold out", IntakeChains.catering(SOLD_OUT).handle(order));
    }

    @Test
    @DisplayName("catering takes orders of any size")
    void cateringHasNoSizeLimit() {
        Order order = new Order(1, List.of("latte", "mocha", "muffin", "scone", "tea", "cookie", "bagel", "juice"));
        assertEquals("#1 sent to the kitchen", IntakeChains.catering(SOLD_OUT).handle(order));
    }
}
