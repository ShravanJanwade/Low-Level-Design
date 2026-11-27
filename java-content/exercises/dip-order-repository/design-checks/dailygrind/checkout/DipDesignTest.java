package dailygrind.checkout;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class DipDesignTest {
    @Test
    @DisplayName("OrderService does not depend on MySqlOrderDatabase")
    void serviceDoesNotKnowTheDatabase() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(OrderService.class);
        noClasses().that().haveSimpleName("OrderService")
                .should().dependOnClassesThat().haveSimpleName("MySqlOrderDatabase")
                .because("the ordering rules should know storage only as an OrderRepository")
                .check(classes);
    }

    @Test
    @DisplayName("MySqlOrderDatabase implements OrderRepository")
    void databaseImplementsTheInterface() {
        assertTrue(
                OrderRepository.class.isAssignableFrom(MySqlOrderDatabase.class),
                "Add implements OrderRepository to MySqlOrderDatabase");
    }

    @Test
    @DisplayName("OrderService keeps its repository in a private final OrderRepository field")
    void serviceHoldsTheInterface() {
        boolean found = Arrays.stream(OrderService.class.getDeclaredFields())
                .anyMatch(field -> field.getType() == OrderRepository.class
                        && Modifier.isPrivate(field.getModifiers())
                        && Modifier.isFinal(field.getModifiers()));
        assertTrue(found, "Declare the field as private final OrderRepository repository");
    }
}
