package movieticketbooking;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import movieticketbooking.service.BookingService;
import movieticketbooking.strategy.PricingPolicy;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("BookingService depends only on the PricingPolicy interface, never on a concrete pricing rule")
    void serviceNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("movieticketbooking");
        noClasses()
                .that().haveSimpleName("BookingService")
                .should().dependOnClassesThat().implement(PricingPolicy.class)
                .because("Main chooses the pricing rule and passes it in, so a new rule never edits BookingService")
                .check(classes);
    }

    @Test
    @DisplayName("BookingService keeps every instance field private")
    void fieldsArePrivate() {
        for (Field field : BookingService.class.getDeclaredFields()) {
            if (Modifier.isStatic(field.getModifiers())) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only BookingService may change who has which seat");
        }
    }
}
