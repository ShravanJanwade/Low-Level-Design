package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class MoneyDesignTest {
    @Test
    @DisplayName("MenuItem and Order no longer use double or float for money")
    void noFloatingPointMoney() {
        for (Class<?> type : List.of(MenuItem.class, Order.class)) {
            List<String> uses = floatingPointUses(type);
            assertTrue(
                    uses.isEmpty(),
                    type.getSimpleName() + " still uses a double or float in " + uses + ". Use Money instead");
        }
    }

    @Test
    @DisplayName("Money stores whole cents in a long")
    void centsInALong() {
        List<Field> fields = instanceFields(Money.class);
        assertTrue(floatingPointUses(Money.class).isEmpty(), "Money must not keep or return a double or float");
        assertTrue(
                fields.stream().anyMatch(field -> field.getType() == long.class),
                "Keep the amount as a long count of cents");
    }

    @Test
    @DisplayName("Money is immutable: every field is final")
    void moneyIsImmutable() {
        for (Field field : instanceFields(Money.class)) {
            assertTrue(
                    Modifier.isFinal(field.getModifiers()),
                    "Make '" + field.getName() + "' final: a value never changes");
        }
    }

    private static List<String> floatingPointUses(Class<?> type) {
        List<String> uses = new ArrayList<>();
        for (Field field : instanceFields(type)) {
            if (isFloatingPoint(field.getType())) {
                uses.add("field " + field.getName());
            }
        }
        for (Method method : type.getDeclaredMethods()) {
            if (isFloatingPoint(method.getReturnType()) || anyFloatingPoint(method.getParameterTypes())) {
                uses.add("method " + method.getName());
            }
        }
        for (Constructor<?> constructor : type.getDeclaredConstructors()) {
            if (anyFloatingPoint(constructor.getParameterTypes())) {
                uses.add("the constructor");
            }
        }
        return uses;
    }

    private static boolean anyFloatingPoint(Class<?>[] types) {
        for (Class<?> type : types) {
            if (isFloatingPoint(type)) {
                return true;
            }
        }
        return false;
    }

    private static boolean isFloatingPoint(Class<?> type) {
        return type == double.class || type == float.class || type == Double.class || type == Float.class;
    }

    private static List<Field> instanceFields(Class<?> type) {
        List<Field> fields = new ArrayList<>();
        for (Field field : type.getDeclaredFields()) {
            if (!Modifier.isStatic(field.getModifiers()) && !field.isSynthetic()) {
                fields.add(field);
            }
        }
        return fields;
    }
}
