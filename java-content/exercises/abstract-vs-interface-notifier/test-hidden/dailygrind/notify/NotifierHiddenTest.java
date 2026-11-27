package dailygrind.notify;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Constructor;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Notifiers, hidden cases")
class NotifierHiddenTest {
    private static final Customer ANA = new Customer("Ana", "ana@example.com", null);
    private static final Customer BEN = new Customer("Ben", "ben@example.com", "555-0142");

    @Test
    @DisplayName("a message longer than 160 characters is cut to fit one SMS")
    void longMessageIsCut() {
        Object sms = newSmsNotifier();
        send(sms, BEN, "x".repeat(200));
        assertEquals(List.of("SMS to 555-0142: " + "x".repeat(157) + "..."), sentBy(sms));
    }

    @Test
    @DisplayName("a message of exactly 160 characters is sent whole")
    void exactFitIsSentWhole() {
        Object sms = newSmsNotifier();
        send(sms, BEN, "y".repeat(160));
        assertEquals(List.of("SMS to 555-0142: " + "y".repeat(160)), sentBy(sms));
    }

    @Test
    @DisplayName("a customer without a phone number cannot get an SMS")
    void noPhoneMeansNoSms() {
        Object sms = newSmsNotifier();
        assertThrows(IllegalArgumentException.class, () -> send(sms, ANA, "Your latte is ready at the counter."));
    }

    @Test
    @DisplayName("the order service still tells customers by email")
    void orderServiceStillUsesEmail() {
        EmailNotifier email = new EmailNotifier();
        new OrderService(email).orderReady(ANA, "latte");
        assertEquals(List.of("EMAIL to ana@example.com: Your latte is ready at the counter."), email.sent());
    }

    @Test
    @DisplayName("sendToAll sends one message to each customer")
    void sendToAllReachesEveryone() {
        EmailNotifier email = new EmailNotifier();
        try {
            EmailNotifier.class
                    .getMethod("sendToAll", List.class, String.class)
                    .invoke(email, List.of(ANA, BEN), "We close in 15 minutes.");
        } catch (NoSuchMethodException e) {
            fail("Give Notifier a default method sendToAll(List<Customer> customers, String message)");
        } catch (ReflectiveOperationException e) {
            fail("sendToAll failed: " + e.getCause());
        }
        assertEquals(
                List.of("EMAIL to ana@example.com: We close in 15 minutes.", "EMAIL to ben@example.com: We close in 15 minutes."),
                email.sent());
    }

    @Test
    @DisplayName("the order service works with a notifier it has never seen")
    void orderServiceWorksWithAnyNotifier() {
        List<String> heard = new ArrayList<>();
        Class<?> type = notifierType();
        Object stranger = Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] {type}, (proxy, method, args) -> {
            if (method.getName().equals("send")) {
                heard.add((String) args[1]);
            }
            return null;
        });
        orderServiceWith(stranger).orderReady(ANA, "cortado");
        assertEquals(List.of("Your cortado is ready at the counter."), heard);
    }

    private static Class<?> notifierType() {
        try {
            Class<?> type = Class.forName("dailygrind.notify.Notifier");
            return type.isInterface() ? type : fail("Make Notifier an interface, not a class");
        } catch (ClassNotFoundException e) {
            return fail("Create an interface named Notifier in the dailygrind.notify package");
        }
    }

    private static Object newSmsNotifier() {
        try {
            return Class.forName("dailygrind.notify.SmsNotifier").getDeclaredConstructor().newInstance();
        } catch (ClassNotFoundException e) {
            return fail("Create a class named SmsNotifier in the dailygrind.notify package");
        } catch (ReflectiveOperationException e) {
            return fail("SmsNotifier needs a public constructor that takes no arguments");
        }
    }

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

    @SuppressWarnings("unchecked")
    private static List<String> sentBy(Object notifier) {
        try {
            return (List<String>) notifier.getClass().getMethod("sent").invoke(notifier);
        } catch (ReflectiveOperationException e) {
            return fail(notifier.getClass().getSimpleName() + " needs a public method sent(), like EmailNotifier");
        }
    }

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
