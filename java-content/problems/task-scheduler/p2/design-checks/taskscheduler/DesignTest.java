package taskscheduler;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.domain.JavaModifier;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.Clock;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("every instance field in the scheduler's classes is private")
    void fieldsArePrivate() {
        fields().that().areDeclaredInClassesThat().haveSimpleNameNotEndingWith("Test")
                .and().areNotStatic()
                .and().doNotHaveModifier(JavaModifier.SYNTHETIC)
                .should().bePrivate()
                .because("only the scheduler may change what is queued and how each task went")
                .allowEmptyShould(true)
                .check(classes());
    }

    @Test
    @DisplayName("the scheduler reads the time only from its injected Clock")
    void timeComesFromTheClock() {
        noClasses().that().haveSimpleNameNotEndingWith("Test")
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .orShould().callMethod(System.class, "nanoTime")
                .orShould().callMethod(Clock.class, "systemUTC")
                .orShould().callMethod(Clock.class, "systemDefaultZone")
                .because("tests and the demo decide what time it is through the Clock they pass in")
                .check(classes());
    }

    private static JavaClasses classes() {
        return new ClassFileImporter().importPackages("taskscheduler");
    }
}
