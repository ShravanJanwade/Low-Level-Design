package dailygrind.checkout;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import java.util.Arrays;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class AdapterDesignTest {
    @Test
    @DisplayName("LegacyGatewayAdapter implements PaymentProcessor, the interface Checkout expects")
    void implementsTheTarget() {
        assertTrue(PaymentProcessor.class.isAssignableFrom(LegacyGatewayAdapter.class));
    }

    @Test
    @DisplayName("LegacyGatewayAdapter holds the gateway in a private final field instead of extending anything")
    void wrapsTheGateway() {
        assertEquals(Object.class, LegacyGatewayAdapter.class.getSuperclass());
        boolean holdsGateway =
                Arrays.stream(LegacyGatewayAdapter.class.getDeclaredFields())
                        .anyMatch(AdapterDesignTest::isPrivateFinalGateway);
        assertTrue(holdsGateway, "Keep the LegacyPaymentGateway in a private final field");
    }

    @Test
    @DisplayName("Checkout depends on PaymentProcessor, never on the legacy gateway")
    void checkoutKnowsOnlyTheTarget() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(Checkout.class);
        noClasses()
                .that()
                .haveSimpleName("Checkout")
                .should()
                .dependOnClassesThat()
                .haveSimpleName("LegacyPaymentGateway")
                .because("the adapter is the only class that should know the old gateway")
                .check(classes);
    }

    private static boolean isPrivateFinalGateway(Field field) {
        int modifiers = field.getModifiers();
        return field.getType() == LegacyPaymentGateway.class
                && Modifier.isPrivate(modifiers)
                && Modifier.isFinal(modifiers);
    }
}
