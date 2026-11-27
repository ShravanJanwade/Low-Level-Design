package dailygrind.notify;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Notifications on every channel")
class NotificationChannelsTest {
    @Test
    @DisplayName("an order-ready email carries the subject and the body")
    void orderReadyEmail() {
        assertEquals(
                "EMAIL to ana@example.com | Order 42 is ready | Your order 42 is waiting at the counter.",
                orderReady(channel("EmailChannel"), 42).send("ana@example.com"));
    }

    @Test
    @DisplayName("an order-ready text message carries only the body")
    void orderReadySms() {
        assertEquals(
                "SMS to 555-0101: Your order 42 is waiting at the counter.",
                orderReady(channel("SmsChannel"), 42).send("555-0101"));
    }

    @Test
    @DisplayName("a promo email keeps the whole body")
    void promoEmail() {
        assertEquals(
                "EMAIL to ana@example.com | 20% off Mocha today"
                        + " | Show this message at the till for 20% off any Mocha before 5 pm.",
                promo(channel("EmailChannel"), "Mocha", 20).send("ana@example.com"));
    }

    @Test
    @DisplayName("a text message over 60 characters is cut to 57 and ends with ...")
    void promoSmsIsCut() {
        assertEquals(
                "SMS to 555-0101: Show this message at the till for 20% off any Mocha befor...",
                promo(channel("SmsChannel"), "Mocha", 20).send("555-0101"));
    }

    @Test
    @DisplayName("a push notification shows only the subject")
    void orderReadyPush() {
        assertEquals("PUSH to ana: Order 42 is ready", orderReady(channel("PushChannel"), 42).send("ana"));
    }

    // Your classes are created by name, so these tests compile before the classes exist.

    private static Channel channel(String simpleName) {
        Object made = construct(simpleName, new Class<?>[0]);
        if (made instanceof Channel channel) {
            return channel;
        }
        return fail(simpleName + " must implement Channel");
    }

    private static Notification orderReady(Channel channel, int orderNumber) {
        return notification("OrderReadyNotification", new Class<?>[] {Channel.class, int.class}, channel, orderNumber);
    }

    private static Notification promo(Channel channel, String drink, int percentOff) {
        return notification(
                "PromoNotification", new Class<?>[] {Channel.class, String.class, int.class}, channel, drink, percentOff);
    }

    private static Notification notification(String simpleName, Class<?>[] types, Object... args) {
        Object made = construct(simpleName, types, args);
        if (made instanceof Notification notification) {
            return notification;
        }
        return fail(simpleName + " must extend Notification");
    }

    private static Object construct(String simpleName, Class<?>[] types, Object... args) {
        try {
            return Class.forName("dailygrind.notify." + simpleName).getConstructor(types).newInstance(args);
        } catch (ClassNotFoundException e) {
            return fail("Create a class named " + simpleName + " in the dailygrind.notify package");
        } catch (NoSuchMethodException e) {
            return fail(simpleName + " needs a public constructor with the parameters the brief lists");
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException problem) {
                throw problem;
            }
            return fail(simpleName + "'s constructor failed: " + e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail("Could not create " + simpleName + ": " + e);
        }
    }
}
