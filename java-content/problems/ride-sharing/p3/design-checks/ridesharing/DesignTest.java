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
import ridesharing.strategy.SurgePricing;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("RideService depends only on the strategy interfaces, never on a concrete strategy")
    void serviceNamesOnlyTheInterfaces() {
        JavaClasses classes = new ClassFileImporter().importPackages("ridesharing");
        noClasses()
                .that().haveSimpleName("RideService")
                .should().dependOnClassesThat().implement(MatchingStrategy.class)
                .orShould().dependOnClassesThat().implement(SurgePricing.class)
                .because("Main chooses the matching and surge rules and injects them, so a new rule never edits RideService")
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
