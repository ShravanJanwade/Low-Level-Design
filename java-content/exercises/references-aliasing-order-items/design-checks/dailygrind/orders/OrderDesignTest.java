package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OrderDesignTest {
    @Test
    @DisplayName("Order's fields are private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : Order.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (Modifier.isStatic(modifiers)) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    "Make '" + field.getName() + "' private and final");
        }
    }

    @Test
    @DisplayName("getItems does not hand out the order's own list")
    void getItemsReturnsAnotherObject() throws IllegalAccessException {
        Order order = new Order("Ana", new ArrayList<>(List.of("latte")));
        assertNotSame(
                itemsOf(order),
                order.getItems(),
                "getItems() returns the order's own list, so callers can change the order. "
                        + "Return a copy or an unmodifiable view.");
    }

    @Test
    @DisplayName("the constructor does not keep the caller's list")
    void constructorCopiesTheList() throws IllegalAccessException {
        List<String> given = new ArrayList<>(List.of("latte"));
        Order order = new Order("Ana", given);
        assertNotSame(
                given,
                itemsOf(order),
                "The constructor stores the caller's list, so the caller can still change the order. Copy it.");
    }

    /** Reads the order's collection field, whatever it is named. */
    private static Object itemsOf(Order order) throws IllegalAccessException {
        for (Field field : Order.class.getDeclaredFields()) {
            if (Collection.class.isAssignableFrom(field.getType())) {
                field.setAccessible(true);
                return field.get(order);
            }
        }
        return fail("Keep the items in a List field inside Order");
    }
}
