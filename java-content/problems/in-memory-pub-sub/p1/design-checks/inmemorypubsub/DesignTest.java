package inmemorypubsub;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.fields;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the classes nested in them, which these rules leave out. */
    private static final String TESTS = ".*Test(\\$.*)?";

    @Test
    @DisplayName("No class in inmemorypubsub has a public instance field")
    void noPublicFields() {
        fields().that().areDeclaredInClassesThat().resideInAPackage("inmemorypubsub..")
                .and().areDeclaredInClassesThat().haveNameNotMatching(TESTS)
                .and().areNotStatic()
                .should().notBePublic()
                .because("logs and positions change only through the broker's methods")
                .allowEmptyShould(true)
                .check(pubSubClasses());
    }

    @Test
    @DisplayName("No class in inmemorypubsub reads the system time itself: the time comes from the Clock")
    void timeComesFromTheClock() {
        noClasses()
                .that().resideInAPackage("inmemorypubsub..")
                .and().haveNameNotMatching(TESTS)
                .should().callMethod(Instant.class, "now")
                .orShould().callMethod(System.class, "currentTimeMillis")
                .because("tests and the demo decide what time it is with a ManualClock")
                .check(pubSubClasses());
    }

    private static JavaClasses pubSubClasses() {
        return new ClassFileImporter().importPackages("inmemorypubsub");
    }
}
