package dailygrind.preorders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pastry pre-orders")
class PreOrderTest {
    private static final LocalTime PICKUP = LocalTime.of(8, 30);

    @Test
    @DisplayName("a pre-order totals price times quantity for every item")
    void total() {
        Object order = create("PreOrder", "Ana", PICKUP);
        call(order, "add", create("Pastry", "croissant", 350L), 2);
        call(order, "add", create("Pastry", "blueberry muffin", 300L), 1);
        assertEquals(1_000L, cents(call(order, "totalCents")));
    }

    @Test
    @DisplayName("a new pre-order is waiting")
    void startsWaiting() {
        assertEquals("WAITING", String.valueOf(call(create("PreOrder", "Ana", PICKUP), "status")));
    }

    @Test
    @DisplayName("the shop marks a pre-order ready, then collected")
    void readyThenCollected() {
        Object order = create("PreOrder", "Ana", PICKUP);
        call(order, "markReady");
        assertEquals("READY", String.valueOf(call(order, "status")));
        call(order, "markCollected");
        assertEquals("COLLECTED", String.valueOf(call(order, "status")));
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
