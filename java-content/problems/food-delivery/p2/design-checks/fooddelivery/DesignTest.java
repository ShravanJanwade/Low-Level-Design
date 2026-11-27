package fooddelivery;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import fooddelivery.search.Specification;
import fooddelivery.service.FoodDeliveryService;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DesignTest {
    private final JavaClasses classes = new ClassFileImporter().importPackages("fooddelivery");

    @Test
    @DisplayName("the service package takes any Specification and names no concrete search rule")
    void searchTakesAnyRule() {
        noClasses()
                .that().resideInAPackage("fooddelivery.service")
                .and().haveSimpleNameNotEndingWith("Test")
                .should().dependOnClassesThat().implement(Specification.class)
                .because("a new search is a new rule combined with and, or and not, never a new service method")
                .check(classes);
    }

    @Test
    @DisplayName("FoodDeliveryService keeps every field private")
    void fieldsArePrivate() {
        for (Field field : FoodDeliveryService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the service may change the orders");
        }
    }
}
