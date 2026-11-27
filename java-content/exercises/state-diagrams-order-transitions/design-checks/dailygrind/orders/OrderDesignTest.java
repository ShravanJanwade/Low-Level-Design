package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OrderDesignTest {
    @Test
    @DisplayName("Order keeps its state in one Status field, not in boolean flags")
    void oneStatusFieldNoFlags() {
        List<Field> fields = instanceFields();
        for (Field field : fields) {
            assertFalse(
                    field.getType() == boolean.class || field.getType() == Boolean.class,
                    "Remove the boolean field '" + field.getName() + "': the status field already says where the order is");
        }
        long statusFields = fields.stream().filter(f -> f.getType() == Order.Status.class).count();
        assertEquals(1, statusFields, "Keep exactly one field of type Order.Status");
    }

    @Test
    @DisplayName("Order has no public setters, so no caller can skip a guard")
    void noPublicSetters() {
        for (Method method : Order.class.getDeclaredMethods()) {
            boolean isPublicSetter =
                    Modifier.isPublic(method.getModifiers()) && method.getName().startsWith("set");
            assertFalse(isPublicSetter, "Remove " + method.getName() + ": change state only through events");
        }
    }

    @Test
    @DisplayName("Order's fields are private")
    void fieldsArePrivate() {
        for (Field field : instanceFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    "Make '" + field.getName() + "' private: only Order's own events may change it");
        }
    }

    private static List<Field> instanceFields() {
        return Arrays.stream(Order.class.getDeclaredFields())
                .filter(f -> !Modifier.isStatic(f.getModifiers()) && !f.isSynthetic())
                .toList();
    }
}
