package coatcheck;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import coatcheck.model.Tag;
import coatcheck.repository.InMemoryTagRepository;
import coatcheck.repository.TagRepository;
import coatcheck.service.CoatCheck;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class CoatCheckDesignTest {
    @Test
    @DisplayName("CoatCheck depends on the TagRepository interface, not on InMemoryTagRepository")
    void dependsOnTheInterface() {
        boolean holdsInterface = Arrays.stream(CoatCheck.class.getDeclaredFields()).anyMatch(f -> f.getType() == TagRepository.class);
        boolean namesConcrete =
                Arrays.stream(CoatCheck.class.getDeclaredFields()).anyMatch(f -> f.getType() == InMemoryTagRepository.class)
                        || Arrays.stream(CoatCheck.class.getDeclaredConstructors())
                                .flatMap(c -> Arrays.stream(c.getParameterTypes()))
                                .anyMatch(t -> t == InMemoryTagRepository.class);

        assertTrue(holdsInterface, "Keep a TagRepository field in CoatCheck, passed in through the constructor");
        assertFalse(namesConcrete, "CoatCheck should take any TagRepository, so a test or a database can supply another one");
    }

    @Test
    @DisplayName("no class has a public field, so every rule goes through a method")
    void noPublicFields() {
        for (Class<?> type : List.of(CoatCheck.class, InMemoryTagRepository.class, Tag.class)) {
            for (Field field : type.getDeclaredFields()) {
                assertFalse(Modifier.isPublic(field.getModifiers()), type.getSimpleName() + "." + field.getName() + " should be private");
            }
        }
    }
}
