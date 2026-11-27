package paymentflow;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Field;
import java.lang.reflect.Modifier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import paymentflow.gateway.PaymentGateway;
import paymentflow.gateway.PaymentRouter;
import paymentflow.gateway.RetryingGateway;
import paymentflow.model.Payment;
import paymentflow.service.PaymentService;

@DisplayName("Design checks")
class DesignTest {
    @Test
    @DisplayName("RetryingGateway is a PaymentGateway that wraps another PaymentGateway")
    void retryingGatewayWrapsAGateway() throws NoSuchMethodException {
        assertTrue(
                PaymentGateway.class.isAssignableFrom(RetryingGateway.class),
                "RetryingGateway should implement PaymentGateway, so it fits wherever a gateway does");
        assertTrue(RetryingGateway.class.getConstructor(PaymentGateway.class, int.class) != null);
    }

    @Test
    @DisplayName("PaymentService depends only on the gateway and router interfaces, never on an adapter or a provider's library")
    void serviceNamesOnlyTheInterfaces() {
        JavaClasses classes = new ClassFileImporter().importPackages("paymentflow");
        noClasses()
                .that().haveSimpleName("PaymentService")
                .should().dependOnClassesThat().implement(PaymentGateway.class)
                .orShould().dependOnClassesThat().implement(PaymentRouter.class)
                .orShould().dependOnClassesThat().resideInAPackage("..thirdparty..")
                .because("adapters keep each provider's library out of the service, so a new provider never edits it")
                .check(classes);
    }

    @Test
    @DisplayName("PaymentService keeps every field private")
    void serviceFieldsArePrivate() {
        for (Field field : PaymentService.class.getDeclaredFields()) {
            assertTrue(
                    Modifier.isPrivate(field.getModifiers()),
                    field.getName() + " should be private: only PaymentService may change a payment");
        }
    }

    @Test
    @DisplayName("a Payment never changes once made: every field is private and final")
    void paymentIsImmutable() {
        for (Field field : Payment.class.getDeclaredFields()) {
            int modifiers = field.getModifiers();
            if (Modifier.isStatic(modifiers)) {
                continue;
            }
            assertTrue(
                    Modifier.isPrivate(modifiers) && Modifier.isFinal(modifiers),
                    field.getName() + " should be private and final: a move makes a new Payment instead");
        }
    }
}
