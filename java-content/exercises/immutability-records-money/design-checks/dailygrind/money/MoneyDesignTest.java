package dailygrind.money;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MoneyDesignTest {
    @Test
    @DisplayName("Money's fields are private and final")
    void fieldsArePrivateAndFinal() {
        for (Field field : Money.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (Modifier.isStatic(modifiers)) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    "Make '" + field.getName() + "' private and final: an immutable Money never changes");
        }
    }

    @Test
    @DisplayName("Money has no setter methods")
    void hasNoSetters() {
        for (Method method : Money.class.getDeclaredMethods()) {
            assertFalse(
                    method.getName().startsWith("set"),
                    "Remove " + method.getName() + "(): once built, a Money must never change");
        }
    }

    @Test
    @DisplayName("Money cannot be subclassed")
    void cannotBeSubclassed() {
        assertTrue(
                Modifier.isFinal(Money.class.getModifiers()),
                "Make Money final, or a record, so no subclass can add state that changes");
    }
}
