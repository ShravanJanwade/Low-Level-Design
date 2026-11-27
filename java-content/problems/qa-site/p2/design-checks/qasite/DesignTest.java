package qasite;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import qasite.service.QaSite;
import qasite.strategy.ReputationPolicy;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("QaSite depends on the ReputationPolicy interface, never on a concrete policy")
    void siteNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("qasite");
        noClasses()
                .that().haveSimpleName("QaSite")
                .should().dependOnClassesThat().implement(ReputationPolicy.class)
                .because("Main chooses the reputation rules and injects them, so new rules never edit QaSite")
                .check(classes);
    }

    @Test
    @DisplayName("QaSite keeps every field private")
    void fieldsArePrivate() {
        for (Field field : QaSite.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only QaSite may change posts and votes");
        }
    }

    @Test
    @DisplayName("no class reads the system clock: every time comes from the injected Clock")
    void noSystemClock() {
        JavaClasses classes = new ClassFileImporter().importPackages("qasite");
        noClasses()
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(LocalDateTime.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests and the demo control time with a ManualClock")
                .check(classes);
    }
}
