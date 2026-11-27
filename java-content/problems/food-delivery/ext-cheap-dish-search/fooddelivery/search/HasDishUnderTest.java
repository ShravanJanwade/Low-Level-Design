package fooddelivery.search;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import fooddelivery.model.MenuItem;
import fooddelivery.model.Restaurant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("HasDishUnder")
class HasDishUnderTest {
    private static final Restaurant SPICE_ROUTE = new Restaurant("spice-route", "Spice Route", "Indian", "CENTRAL", 46, 30,
            List.of(new MenuItem("butter-chicken", "Butter chicken", 1_250), new MenuItem("garlic-naan", "Garlic naan", 350)));

    @Test
    @DisplayName("matches a restaurant with any dish under the limit")
    void cheapDish() {
        assertTrue(new HasDishUnder(400).isSatisfiedBy(SPICE_ROUTE));
    }

    @Test
    @DisplayName("a dish that costs exactly the limit is not under it")
    void exactlyTheLimit() {
        assertFalse(new HasDishUnder(350).isSatisfiedBy(SPICE_ROUTE));
    }

    @Test
    @DisplayName("combines with the other rules like any specification")
    void combines() {
        assertFalse(new HasDishUnder(400).and(new CuisineIs("Thai")).isSatisfiedBy(SPICE_ROUTE));
        assertThrows(IllegalArgumentException.class, () -> new HasDishUnder(0));
    }
}
