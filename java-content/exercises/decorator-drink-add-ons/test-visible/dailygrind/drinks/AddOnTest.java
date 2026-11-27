package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Add-ons")
class AddOnTest {
    @Test
    @DisplayName("an extra shot adds 75 cents to an espresso")
    void extraShotPrice() {
        assertEquals(375, wrap("ExtraShot", new Espresso()).priceCents());
    }

    @Test
    @DisplayName("an extra shot adds its name to the description")
    void extraShotDescription() {
        assertEquals("Espresso, extra shot", wrap("ExtraShot", new Espresso()).description());
    }

    @Test
    @DisplayName("caramel drizzle adds 50 cents to a latte")
    void caramelDrizzlePrice() {
        assertEquals(500, wrap("CaramelDrizzle", new Latte()).priceCents());
    }

    @Test
    @DisplayName("two extra shots stack: 300 + 75 + 75 cents")
    void twoShotsStack() {
        assertEquals(450, wrap("ExtraShot", wrap("ExtraShot", new Espresso())).priceCents());
    }

    @Test
    @DisplayName("a staff discount halves everything it wraps, rounding down")
    void staffDiscountHalves() {
        assertEquals(262, wrap("StaffDiscount", wrap("ExtraShot", new Latte())).priceCents());
    }

    @Test
    @DisplayName("a staff discount marks the description")
    void staffDiscountDescription() {
        assertEquals("Latte (staff)", wrap("StaffDiscount", new Latte()).description());
    }

    /** Wraps a drink in the named add-on, found by name so these tests compile before the class exists. */
    static Drink wrap(String addOn, Drink inner) {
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
