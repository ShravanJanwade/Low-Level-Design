package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Add-ons, hidden cases")
class AddOnHiddenTest {
    @Test
    @DisplayName("the order of the layers changes a discounted price")
    void orderMatters() {
        assertEquals(225, wrap("ExtraShot", wrap("StaffDiscount", new Espresso())).priceCents());
        assertEquals(187, wrap("StaffDiscount", wrap("ExtraShot", new Espresso())).priceCents());
    }

    @Test
    @DisplayName("a staff discount covers every layer inside it")
    void discountCoversInnerLayers() {
        Drink order = wrap("StaffDiscount", wrap("CaramelDrizzle", wrap("ExtraShot", new Espresso())));
        assertEquals(212, order.priceCents());
    }

    @Test
    @DisplayName("add-ons wrap each other and list their names from the inside out")
    void layersListInsideOut() {
        Drink order = wrap("CaramelDrizzle", wrap("ExtraShot", new Latte()));
        assertEquals("Latte, extra shot, caramel drizzle", order.description());
        assertEquals(575, order.priceCents());
    }

    @Test
    @DisplayName("an add-on wraps a drink it has never seen")
    void wrapsAnyDrink() {
        Drink order = wrap("ExtraShot", drink("Cold brew", 400));
        assertEquals(475, order.priceCents());
        assertEquals("Cold brew, extra shot", order.description());
    }

    @Test
    @DisplayName("a staff discount rounds a 1-cent drink down to 0")
    void roundsDown() {
        assertEquals(0, wrap("StaffDiscount", drink("Sample", 1)).priceCents());
    }

    @Test
    @DisplayName("every add-on rejects a missing drink")
    void rejectsMissingDrink() {
        for (String addOn : List.of("ExtraShot", "CaramelDrizzle", "StaffDiscount")) {
            assertThrows(NullPointerException.class, () -> wrap(addOn, null), addOn + " should reject a null drink");
        }
    }

    /** A stand-in drink that none of the add-ons know about. */
    private static Drink drink(String name, long cents) {
        return new Drink() {
            @Override
            public long priceCents() {
                return cents;
            }

            @Override
            public String description() {
                return name;
            }
        };
    }

    /** Wraps a drink in the named add-on, found by name so these tests compile before the class exists. */
    private static Drink wrap(String addOn, Drink inner) {
        try {
            Object drink = Class.forName("dailygrind.drinks." + addOn)
                    .getConstructor(Drink.class)
                    .newInstance(inner);
            if (drink instanceof Drink wrapped) {
                return wrapped;
            }
            return fail(addOn + " must be a Drink: make it extend AddOn");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + addOn + " in the dailygrind.drinks package");
        } catch (NoSuchMethodException e) {
            return fail(addOn + " needs a public constructor that takes the Drink it wraps");
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException problem) {
                throw problem;
            }
            return fail(addOn + "'s constructor failed", e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail(addOn + " could not be created: " + e);
        }
    }
}
