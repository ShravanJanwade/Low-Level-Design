package hitcounter;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackages("hitcounter");

    @Test
    @DisplayName("HitCounter keeps its hits in fixed-size arrays, so its memory never grows with traffic")
    void fixedMemory() {
        Field[] fields = HitCounter.class.getDeclaredFields();
        assertTrue(Arrays.stream(fields).anyMatch(field -> field.getType().isArray()), "keep the buckets in arrays");
        for (Field field : fields) {
            assertFalse(
                    Collection.class.isAssignableFrom(field.getType()) || Map.class.isAssignableFrom(field.getType()),
                    field.getName() + " is a collection that grows with every hit; use a circular buffer of buckets");
        }
    }

    @Test
    @DisplayName("HitCounter and KeyedHitCounter keep every field private")
    void fieldsArePrivate() {
        for (Class<?> type : List.of(HitCounter.class, KeyedHitCounter.class)) {
            for (Field field : type.getDeclaredFields()) {
                if (!Modifier.isStatic(field.getModifiers())) {
                    assertTrue(Modifier.isPrivate(field.getModifiers()), type.getSimpleName() + "." + field.getName() + " should be private");
                }
            }
        }
    }

    @Test
    @DisplayName("KeyedHitCounter builds on HitCounter instead of repeating the window logic")
    void reusesHitCounter() {
        classes()
                .that().haveSimpleName("KeyedHitCounter")
                .should().dependOnClassesThat().haveSimpleName("HitCounter")
                .because("one key's window is exactly what HitCounter already does")
                .check(CLASSES);
    }

    @Test
    @DisplayName("time comes only from the injected Clock")
    void noSystemClock() {
        noClasses()
                .that().haveSimpleNameNotEndingWith("Test")
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(System.class, "nanoTime")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests move a ManualClock to put hits exactly where they need them")
                .check(CLASSES);
    }
}
