package dailygrind.notify;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import java.lang.reflect.Method;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Design checks")
class NotifierDesignTest {
    @Test
    @DisplayName("Notifier is an interface")
    void notifierIsAnInterface() {
        assertTrue(notifierType().isInterface(), "Make Notifier an interface, so any class can implement it");
    }

    @Test
    @DisplayName("EmailNotifier and SmsNotifier implement Notifier")
    void bothNotifiersImplementTheInterface() {
        Class<?> notifier = notifierType();
        assertTrue(notifier.isAssignableFrom(EmailNotifier.class), "EmailNotifier must implement Notifier");
        assertTrue(notifier.isAssignableFrom(smsNotifierType()), "SmsNotifier must implement Notifier");
    }

    @Test
    @DisplayName("Notifier gives sendToAll a default body")
    void sendToAllIsADefaultMethod() {
        try {
            Method method = notifierType().getMethod("sendToAll", List.class, String.class);
            assertTrue(method.isDefault(), "sendToAll should be a default method of Notifier");
        } catch (NoSuchMethodException e) {
            fail("Give Notifier a default method sendToAll(List<Customer> customers, String message)");
        }
    }

    @Test
    @DisplayName("OrderService depends on the Notifier interface, not on EmailNotifier or SmsNotifier")
    void orderServiceDependsOnTheInterface() {
        JavaClasses classes = new ClassFileImporter().importPackagesOf(OrderService.class);
        noClasses()
                .that().haveSimpleName("OrderService")
                .should().dependOnClassesThat().haveSimpleName("EmailNotifier")
                .orShould().dependOnClassesThat().haveSimpleName("SmsNotifier")
                .because("OrderService should work with any Notifier, including ones written later")
                .check(classes);
    }

    private static Class<?> notifierType() {
        try {
            return Class.forName("dailygrind.notify.Notifier");
        } catch (ClassNotFoundException e) {
            return fail("Create an interface named Notifier in the dailygrind.notify package");
        }
    }

    private static Class<?> smsNotifierType() {
        try {
            return Class.forName("dailygrind.notify.SmsNotifier");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named SmsNotifier in the dailygrind.notify package");
        }
    }
}
