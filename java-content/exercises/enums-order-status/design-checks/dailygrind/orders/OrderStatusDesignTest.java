package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OrderStatusDesignTest {
    @Test
    @DisplayName("OrderStatus keeps no mutable state")
    void noMutableState() {
        for (Field field : fieldsOfEveryConstant()) {
            assertTrue(
                    Modifier.isFinal(field.getModifiers()),
                    "Make the field " + field.getName()
                            + " final: each constant is shared by every order in the app");
        }
    }

    @Test
    @DisplayName("Order keeps its status in a private OrderStatus field")
    void privateStatusField() {
        boolean found = false;
        for (Field field : Order.class.getDeclaredFields()) {
            if (field.getType() == OrderStatus.class) {
                found = true;
                assertTrue(
                        Modifier.isPrivate(field.getModifiers()),
                        "Make the status field private, so only moveTo can change it");
            }
        }
        assertTrue(found, "Order should hold its status as an OrderStatus");
    }

    @Test
    @DisplayName("Order has no setter that skips the rules")
    void noSetter() {
        for (Method method : Order.class.getDeclaredMethods()) {
            assertFalse(
                    Modifier.isPublic(method.getModifiers()) && method.getName().startsWith("set"),
                    "Remove " + method.getName() + ": every status change should go through moveTo");
        }
    }

    /** Fields of the enum and of any constant-specific bodies, which compile to their own classes. */
    private static List<Field> fieldsOfEveryConstant() {
        List<Field> fields = new ArrayList<>(List.of(OrderStatus.class.getDeclaredFields()));
        for (OrderStatus status : OrderStatus.values()) {
            if (status.getClass() != OrderStatus.class) {
                fields.addAll(List.of(status.getClass().getDeclaredFields()));
            }
        }
        fields.removeIf(Field::isSynthetic);
        return fields;
    }
}
