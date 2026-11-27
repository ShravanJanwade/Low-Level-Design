package dailygrind.terminal;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class PaymentResultDesignTest {
    @Test
    @DisplayName("PaymentResult is a sealed interface")
    void sealedInterface() {
        assertTrue(
                PaymentResult.class.isInterface() && PaymentResult.class.isSealed(),
                "Declare it as: public sealed interface PaymentResult permits Approved, Declined, Pending");
    }

    @Test
    @DisplayName("PaymentResult permits exactly Approved, Declined and Pending")
    void permitsThreeOutcomes() {
        Class<?>[] permitted = PaymentResult.class.getPermittedSubclasses();
        Set<String> names = permitted == null
                ? Set.of()
                : Arrays.stream(permitted).map(Class::getSimpleName).collect(Collectors.toSet());
        assertEquals(Set.of("Approved", "Declined", "Pending"), names, "List exactly the three outcomes after permits");
    }

    @Test
    @DisplayName("every outcome is a record that holds only its own data")
    void recordsWithTheirOwnData() {
        assertComponents("Approved", "amountCents:long", "receiptId:String");
        assertComponents("Declined", "amountCents:long", "reason:String");
        assertComponents("Pending", "amountCents:long", "reference:String");
    }

    @Test
    @DisplayName("Receipts tells outcomes apart by type, not by comparing status strings")
    void noStatusStrings() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Receipts.class);
        noClasses()
                .that().haveSimpleName("Receipts")
                .should().callMethod(String.class, "equals", Object.class)
                .because("instanceof patterns let the compiler see each outcome's type")
                .check(classes);
    }

    private static void assertComponents(String name, String... expected) {
        Class<?> type;
        try {
            type = Class.forName("dailygrind.terminal." + name);
        } catch (ClassNotFoundException e) {
            fail("Create a record named " + name + " in the dailygrind.terminal package");
            return;
        }
        RecordComponent[] parts = type.getRecordComponents();
        assertNotNull(parts, "Make " + name + " a record");
        List<String> actual = Arrays.stream(parts)
                .map(part -> part.getName() + ":" + part.getType().getSimpleName())
                .toList();
        assertEquals(List.of(expected), actual, name + " should have exactly these components, in this order");
    }
}
