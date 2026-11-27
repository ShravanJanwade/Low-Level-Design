package vendingmachine;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import vendingmachine.service.VendingMachine;
import vendingmachine.strategy.PaymentMethod;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("the machine and its states depend only on the PaymentMethod interface, never on a concrete method")
    void serviceNamesOnlyTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackages("vendingmachine");
        noClasses()
                .that().resideInAPackage("vendingmachine.service")
                .and().haveSimpleNameNotEndingWith("Test")
                .should().dependOnClassesThat().implement(PaymentMethod.class)
                .because("the customer chooses the payment method, so a new one never edits the machine")
                .check(classes);
    }

    @Test
    @DisplayName("VendingMachine keeps every field private")
    void fieldsArePrivate() {
        for (Field field : VendingMachine.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only the machine and its states may change it");
        }
    }
}
