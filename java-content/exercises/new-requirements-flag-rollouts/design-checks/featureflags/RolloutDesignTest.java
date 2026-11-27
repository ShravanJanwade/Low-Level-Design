package featureflags;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class RolloutDesignTest {
    @Test
    @DisplayName("Rollout is an interface with one method, includes(String)")
    void rolloutIsAnInterface() throws NoSuchMethodException {
        Class<?> rollout = type("Rollout");

        assertTrue(rollout.isInterface(), "Rollout should be an interface, so each way of choosing users can be its own class");
        Method includes = rollout.getMethod("includes", String.class);
        assertEquals(boolean.class, includes.getReturnType(), "includes(String) should return boolean");
    }

    @Test
    @DisplayName("UserListRollout and PercentageRollout each implement Rollout")
    void eachRuleIsAClass() {
        Class<?> rollout = type("Rollout");

        for (String name : new String[] {"UserListRollout", "PercentageRollout"}) {
            assertTrue(rollout.isAssignableFrom(type(name)), name + " should implement Rollout");
        }
    }

    @Test
    @DisplayName("Flag holds a Rollout instead of an on/off boolean")
    void flagHoldsARollout() {
        Class<?> rollout = type("Rollout");
        Field[] fields = Arrays.stream(Flag.class.getDeclaredFields())
                .filter(f -> !Modifier.isStatic(f.getModifiers()))
                .toArray(Field[]::new);

        for (Field field : fields) {
            assertTrue(field.getType() != boolean.class && field.getType() != Boolean.class,
                    "Flag's field '" + field.getName() + "' is a boolean: let a Rollout decide who the flag is on for");
        }
        assertTrue(Arrays.stream(fields).anyMatch(f -> f.getType() == rollout), "Flag should keep a field of type Rollout");
    }

    private static Class<?> type(String simpleName) {
        try {
            return Class.forName("featureflags." + simpleName);
        } catch (ClassNotFoundException e) {
            return fail("Create " + simpleName + " in the featureflags package");
        }
    }
}
