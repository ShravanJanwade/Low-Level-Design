package ridesharing;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ridesharing.service.RideService;
import ridesharing.strategy.MatchingStrategy;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("RideService depends only on the MatchingStrategy interface, never on a concrete matcher")
    void serviceNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("ridesharing");
        noClasses()
                .that().haveSimpleName("RideService")
                .should().dependOnClassesThat().implement(MatchingStrategy.class)
                .because("Main chooses the matching rule and injects it, so a new rule never edits RideService")
                .check(classes);
    }

    @Test
    @DisplayName("RideService keeps every field private")
    void fieldsArePrivate() {
        for (Field field : RideService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only RideService may change who is free");
        }
    }
}
