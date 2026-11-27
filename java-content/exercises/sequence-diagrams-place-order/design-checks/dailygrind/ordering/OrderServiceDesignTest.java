package dailygrind.ordering;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class OrderServiceDesignTest {
    @Test
    @DisplayName("OrderService keeps its collaborators in private final fields")
    void collaboratorsArePrivateAndFinal() {
        for (Field field : OrderService.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    "Make '" + field.getName() + "' private and final: each participant is wired once, in the constructor");
        }
    }

    @Test
    @DisplayName("OrderService talks to its collaborators through interfaces")
    void collaboratorsAreInterfaces() {
        for (Field field : OrderService.class.getDeclaredFields()) {
            assertTrue(
                    field.getType().isInterface(),
                    "'" + field.getName() + "' should be typed as an interface, so tests can swap in a recording fake");
        }
    }

    @Test
    @DisplayName("OrderService does not depend on the concrete StockRoom")
    void noConcreteStockRoom() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(OrderService.class);
        noClasses()
                .that().haveSimpleName("OrderService")
                .should().dependOnClassesThat().haveSimpleName("StockRoom")
                .because("the use case should work with any Inventory, including a test fake")
                .check(classes);
    }
}
