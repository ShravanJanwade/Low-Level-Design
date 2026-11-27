package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OrderDesignTest {
    @Test
    @DisplayName("Order keeps every field private and final, so a built order never changes")
    void fieldsArePrivateAndFinal() {
        for (Field field : Order.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(Modifier.isPrivate(modifiers), field.getName() + " should be private");
            assertTrue(Modifier.isFinal(modifiers), field.getName() + " should be final");
        }
    }

    @Test
    @DisplayName("Order has no public constructor, so every order goes through the builder")
    void noPublicConstructor() {
        for (Constructor<?> constructor : Order.class.getDeclaredConstructors()) {
            assertFalse(
                    Modifier.isPublic(constructor.getModifiers()),
                    "Make Order's constructor private; callers use Order.builder(...)");
        }
    }

    @Test
    @DisplayName("Order has no setters")
    void noSetters() {
        for (Method method : Order.class.getDeclaredMethods()) {
            assertFalse(
                    method.getName().startsWith("set") && Modifier.isPublic(method.getModifiers()),
                    "Remove " + method.getName() + ": a built order must not change");
        }
    }

    @Test
    @DisplayName("Order.Builder is a static nested class of Order")
    void builderIsNested() {
        assertEquals(Order.class, Order.Builder.class.getDeclaringClass());
        assertTrue(Modifier.isStatic(Order.Builder.class.getModifiers()));
    }
}
