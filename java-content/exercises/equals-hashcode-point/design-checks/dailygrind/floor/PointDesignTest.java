package dailygrind.floor;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PointDesignTest {
    @Test
    @DisplayName("Point overrides equals(Object)")
    void overridesEquals() {
        assertTrue(
                declares("equals", Object.class),
                "Declare public boolean equals(Object other). HashMap and HashSet only ever call that version.");
    }

    @Test
    @DisplayName("Point overrides hashCode()")
    void overridesHashCode() {
        assertTrue(
                declares("hashCode"),
                "Declare public int hashCode(). Without it, equal points land in different buckets.");
    }

    @Test
    @DisplayName("Point has no equals(Point) overload")
    void noEqualsOverload() {
        assertFalse(
                declares("equals", Point.class),
                "Remove equals(Point other). It overloads equals instead of overriding it, so collections never call it.");
    }

    @Test
    @DisplayName("Point's fields are private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : Point.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (Modifier.isStatic(modifiers)) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    "Make '" + field.getName() + "' private and final: a key that changes after it is stored gets lost");
        }
    }

    private static boolean declares(String name, Class<?>... parameterTypes) {
        for (Method method : Point.class.getDeclaredMethods()) {
            if (method.getName().equals(name) && Arrays.equals(method.getParameterTypes(), parameterTypes)) {
                return true;
            }
        }
        return false;
    }
}
