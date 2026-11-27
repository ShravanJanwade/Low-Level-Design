package fooddelivery;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import fooddelivery.search.Specification;
import fooddelivery.service.FoodDeliveryService;
import fooddelivery.strategy.AssignmentStrategy;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    /** Test classes, and the helpers nested inside them, are not part of the design. */
    private static final String TESTS = ".*Test.*";

    private final JavaClasses classes = new ClassFileImporter().importPackages("fooddelivery");

    @Test
    @DisplayName("the service package takes any Specification and names no concrete search rule")
    void searchTakesAnyRule() {
        noClasses()
                .that().resideInAPackage("fooddelivery.service")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().implement(Specification.class)
                .because("a new search is a new rule combined with and, or and not, never a new service method")
                .check(classes);
    }

    @Test
    @DisplayName("the service package depends only on the AssignmentStrategy interface, never on a concrete rule")
    void assignmentIsAStrategy() {
        noClasses()
                .that().resideInAPackage("fooddelivery.service")
                .and().haveNameNotMatching(TESTS)
                .should().dependOnClassesThat().implement(AssignmentStrategy.class)
                .because("Main chooses how partners are assigned, so a new rule never edits the service")
                .check(classes);
    }

    @Test
    @DisplayName("FoodDeliveryService keeps every field private")
    void fieldsArePrivate() {
        for (Field field : FoodDeliveryService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the service may change orders and partners");
        }
    }
}
