package dailygrind.loyalty;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Constructor;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class InjectionDesignTest {
    private static final JavaClasses CLASSES = new ClassFileImporter().importPackagesOf(StampService.class);

    @Test
    @DisplayName("StampService never reads the system clock itself")
    void serviceDoesNotReadTheSystemClock() {
        noClasses().that().haveSimpleName("StampService")
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(LocalDateTime.class, "now")
                .orShould().callMethod(LocalDate.class, "now")
                .orShould().callMethod(LocalTime.class, "now")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .because("the time should come from the Clock that StampService is given")
                .check(CLASSES);
    }

    @Test
    @DisplayName("StampService does not create its own repository")
    void serviceDoesNotCreateItsRepository() {
        noClasses().that().haveSimpleName("StampService")
                .should().dependOnClassesThat().haveSimpleName("SqlStampRepository")
                .because("the composition root, Main, should choose and create the repository")
                .check(CLASSES);
    }

    @Test
    @DisplayName("StampService takes its repository and clock in its only constructor")
    void serviceHasOneInjectingConstructor() {
        Constructor<?>[] constructors = StampService.class.getConstructors();
        assertEquals(1, constructors.length, "Give StampService exactly one public constructor");
        assertArrayEquals(
                new Class<?>[] {StampRepository.class, Clock.class},
                constructors[0].getParameterTypes(),
                "The constructor should take (StampRepository repository, Clock clock)");
    }

    @Test
    @DisplayName("StampService keeps its collaborators in private final fields")
    void collaboratorsArePrivateFinalFields() {
        for (Class<?> type : new Class<?>[] {StampRepository.class, Clock.class}) {
            boolean found = false;
            for (Field field : StampService.class.getDeclaredFields()) {
                int modifiers = field.getModifiers();
                if (field.getType() == type && Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers)) {
                    found = true;
                }
            }
            assertTrue(found, "Keep the " + type.getSimpleName() + " in a private final field");
        }
    }
}
