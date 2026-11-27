package dailygrind.notify;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.InvocationTargetException;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Notifiers")
class NotifierTest {
    private static final Customer ANA = new Customer("Ana", "ana@example.com", null);
    private static final Customer BEN = new Customer("Ben", "ben@example.com", "555-0142");

    @Test
    @DisplayName("the email notifier writes to the customer's email address")
    void emailGoesToTheEmailAddress() {
        EmailNotifier email = new EmailNotifier();
        email.send(ANA, "Your latte is ready at the counter.");
        assertEquals(List.of("EMAIL to ana@example.com: Your latte is ready at the counter."), email.sent());
    }

    @Test
    @DisplayName("an SMS notifier writes to the customer's phone number")
    void smsGoesToThePhoneNumber() {
        Object sms = newSmsNotifier();
        send(sms, BEN, "Your flat white is ready at the counter.");
        assertEquals(List.of("SMS to 555-0142: Your flat white is ready at the counter."), sentBy(sms));
    }

    @Test
    @DisplayName("the order service can tell a customer by SMS")
    void orderServiceCanUseSms() {
        Object sms = newSmsNotifier();
        orderServiceWith(sms).orderReady(BEN, "mocha");
        assertEquals(List.of("SMS to 555-0142: Your mocha is ready at the counter."), sentBy(sms));
    }

    /** Creates your SmsNotifier by name, so these tests compile before the class exists. */
    private static Object newSmsNotifier() {
        try {
            return Class.forName("dailygrind.notify.SmsNotifier").getDeclaredConstructor().newInstance();
        } catch (ClassNotFoundException e) {
            return fail("Create a class named SmsNotifier in the dailygrind.notify package");
        } catch (ReflectiveOperationException e) {
            return fail("SmsNotifier needs a public constructor that takes no arguments");
        }
    }

    /** Calls send(Customer, String) on any notifier, passing on any exception it throws. */
    private static void send(Object notifier, Customer customer, String message) {
        try {
            notifier.getClass().getMethod("send", Customer.class, String.class).invoke(notifier, customer, message);
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException runtime) {
                throw runtime;
            }
            throw new AssertionError(e.getCause());
        } catch (ReflectiveOperationException e) {
            fail(notifier.getClass().getSimpleName() + " needs a public method send(Customer customer, String message)");
        }
    }

    /** Reads the messages a notifier recorded. */
    @SuppressWarnings("unchecked")
    private static List<String> sentBy(Object notifier) {
        try {
            return (List<String>) notifier.getClass().getMethod("sent").invoke(notifier);
        } catch (ReflectiveOperationException e) {
            return fail(notifier.getClass().getSimpleName() + " needs a public method sent(), like EmailNotifier");
        }
    }

    /** Builds an OrderService around any notifier its constructor accepts. */
    private static OrderService orderServiceWith(Object notifier) {
        for (Constructor<?> constructor : OrderService.class.getConstructors()) {
            Class<?>[] parameters = constructor.getParameterTypes();
            if (parameters.length == 1 && parameters[0].isInstance(notifier)) {
                try {
                    return (OrderService) constructor.newInstance(notifier);
                } catch (ReflectiveOperationException e) {
                    return fail("Could not create an OrderService: " + e);
                }
            }
        }
        return fail("OrderService's constructor should accept any Notifier, not only an EmailNotifier");
    }
}
