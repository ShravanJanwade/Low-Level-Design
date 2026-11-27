package dailygrind.kitchen;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MutabilityDesignTest {
    @Test
    @DisplayName("OrderLine's fields are all final")
    void orderLineFieldsAreFinal() {
        for (Field field : OrderLine.class.getDeclaredFields()) {
            if (!Modifier.isStatic(field.getModifiers())) {
                assertTrue(
                        Modifier.isFinal(field.getModifiers()),
                        "Make OrderLine." + field.getName() + " final: a line should never change once made");
            }
        }
    }

    @Test
    @DisplayName("OrderLine and Order have no setters")
    void noSetters() {
        for (Class<?> type : new Class<?>[] {OrderLine.class, Order.class}) {
            for (Method method : type.getDeclaredMethods()) {
                boolean publicSetter = Modifier.isPublic(method.getModifiers()) && method.getName().startsWith("set");
                assertFalse(
                        publicSetter,
                        "Remove " + type.getSimpleName() + "." + method.getName()
                                + ": use withQuantity, or a named method such as startBrewing()");
            }
        }
    }

    @Test
    @DisplayName("Order keeps its fields private")
    void orderFieldsArePrivate() {
        for (Field field : Order.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    "Make Order." + field.getName() + " private: only Order's methods may change it");
        }
    }
}
