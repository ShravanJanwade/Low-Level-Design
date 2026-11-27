package dailygrind.welcome;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class GreetingDesignTest {
    @Test
    @DisplayName("Greeting uses the time it is given, not the system clock")
    void usesTheTimeItIsGiven() {
        JavaClasses classes = new ClassFileImporter().importClasses(Greeting.class);
        noClasses()
                .that().haveSimpleName("Greeting")
                .should().callMethod(LocalTime.class, "now")
                .because("a greeting that reads the clock gives different answers at different times, so its tests could never be repeated")
                .check(classes);
    }
}
