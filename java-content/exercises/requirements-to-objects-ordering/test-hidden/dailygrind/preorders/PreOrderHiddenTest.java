package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pastry pre-orders, hidden cases")
class PreOrderHiddenTest {
    private static final LocalTime PICKUP = LocalTime.of(8, 30);

    @Test
    @DisplayName("an empty pre-order totals 0")
    void emptyTotal() {
        assertEquals(0L, cents(call(create("PreOrder", "Ana", PICKUP), "totalCents")));
    }

    @Test
    @DisplayName("a pre-order cannot be collected before it is ready")
    void notCollectedBeforeReady() {
        Object order = create("PreOrder", "Ana", PICKUP);
        assertThrows(IllegalStateException.class, () -> call(order, "markCollected"));
    }

    @Test
    @DisplayName("a quantity below 1 is rejected")
    void quantityAtLeastOne() {
        Object order = create("PreOrder", "Ana", PICKUP);
        Object croissant = create("Pastry", "croissant", 350L);
        assertThrows(IllegalArgumentException.class, () -> call(order, "add", croissant, 0));
    }

    @Test
    @DisplayName("a pastry with a negative price is rejected")
    void noNegativePrice() {
        assertThrows(IllegalArgumentException.class, () -> create("Pastry", "croissant", -1L));
    }

    @Test
    @DisplayName("the pickup time is kept as given")
    void pickupTime() {
        assertEquals(PICKUP, call(create("PreOrder", "Ana", PICKUP), "pickupTime"));
    }

    @Test
    @DisplayName("an item knows its own subtotal")
    void itemSubtotal() {
        Object item = create("PreOrderItem", create("Pastry", "croissant", 350L), 3);
        assertEquals(1_050L, cents(call(item, "subtotalCents")));
    }

    private static long cents(Object value) {
        return ((Number) value).longValue();
    }

    /** Creates one of your classes by name, so these tests compile before the classes exist. */
    private static Object create(String className, Object... args) {
        for (Constructor<?> constructor : type(className).getConstructors()) {
            if (constructor.getParameterCount() != args.length) {
                continue;
            }
            try {
                return constructor.newInstance(args);
            } catch (InvocationTargetException e) {
                throw rethrow(e);
            } catch (ReflectiveOperationException | IllegalArgumentException e) {
                // The argument types do not match this constructor; try the next one.
            }
        }
        return fail(className + " needs a public constructor that matches the brief");
    }

    /** Calls a public method of your class by name. */
    private static Object call(Object target, String methodName, Object... args) {
        for (Method method : target.getClass().getMethods()) {
            if (!method.getName().equals(methodName) || method.getParameterCount() != args.length) {
                continue;
            }
            try {
                return method.invoke(target, args);
            } catch (InvocationTargetException e) {
                throw rethrow(e);
            } catch (ReflectiveOperationException | IllegalArgumentException e) {
                // The argument types do not match this method; try the next one.
            }
        }
        return fail(target.getClass().getSimpleName() + " needs a public method " + methodName + " that matches the brief");
    }

    private static Class<?> type(String className) {
        try {
            return Class.forName("dailygrind.preorders." + className);
        } catch (ClassNotFoundException e) {
            return fail("Create " + className + " in the dailygrind.preorders package");
        }
    }

    private static RuntimeException rethrow(InvocationTargetException e) {
        if (e.getCause() instanceof RuntimeException failure) {
            return failure;
        }
        return new IllegalStateException(e.getCause());
    }
}
