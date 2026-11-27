package dailygrind.storage;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.lang.reflect.ParameterizedType;
import java.lang.reflect.Type;
import java.lang.reflect.TypeVariable;
import java.util.Arrays;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class InMemoryRepositoryDesignTest {
    @Test
    @DisplayName("InMemoryRepository declares the type parameters T and ID")
    void typeParameters() {
        String names = Arrays.toString(repositoryClass().getTypeParameters());
        assertEquals("[T, ID]", names, "Declare the class as InMemoryRepository<T extends Identifiable<ID>, ID>");
    }

    @Test
    @DisplayName("T is bounded by Identifiable, so save can ask an item for its id")
    void boundedByIdentifiable() {
        TypeVariable<?>[] parameters = repositoryClass().getTypeParameters();
        assertTrue(parameters.length > 0, "Declare the type parameter T");
        Type bound = parameters[0].getBounds()[0];
        boolean identifiable =
                bound instanceof ParameterizedType parameterized
                        && parameterized.getRawType() == Identifiable.class;
        assertTrue(identifiable, "Write T extends Identifiable<ID>, so the repository can call item.id()");
    }

    @Test
    @DisplayName("InMemoryRepository keeps its items in a private final Map")
    void mapField() {
        boolean found = false;
        for (Field field : instanceFields()) {
            if (Map.class.isAssignableFrom(field.getType())) {
                found = Modifier.isPrivate(field.getModifiers()) && Modifier.isFinal(field.getModifiers());
            }
        }
        assertTrue(found, "Keep the items in a private final Map<ID, T>, so findById does not scan a list");
    }

    @Test
    @DisplayName("InMemoryRepository has no static state")
    void noStaticState() {
        for (Field field : repositoryClass().getDeclaredFields()) {
            assertFalse(
                    Modifier.isStatic(field.getModifiers()) && !field.isSynthetic(),
                    "Remove the static field " + field.getName() + ": each repository owns its own items");
        }
    }

    private static Field[] instanceFields() {
        return Arrays.stream(repositoryClass().getDeclaredFields())
                .filter(field -> !Modifier.isStatic(field.getModifiers()))
                .toArray(Field[]::new);
    }

    private static Class<?> repositoryClass() {
        try {
            return Class.forName("dailygrind.storage.InMemoryRepository");
        } catch (ClassNotFoundException e) {
            return fail("Create a generic class named InMemoryRepository in the dailygrind.storage package");
        }
    }
}
