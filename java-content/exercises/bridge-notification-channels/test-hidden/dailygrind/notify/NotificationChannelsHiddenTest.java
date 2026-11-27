package dailygrind.notify;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Notifications on every channel, hidden cases")
class NotificationChannelsHiddenTest {
    @Test
    @DisplayName("a notification works with any Channel, even one written in a test")
    void anyChannel() {
        Channel recorder = (recipient, subject, body) -> recipient + "|" + subject + "|" + body;
        assertEquals("ana|Order 7 is ready|Your order 7 is waiting at the counter.", orderReady(recorder, 7).send("ana"));
    }

    @Test
    @DisplayName("a text message of exactly 60 characters is sent whole")
    void sixtyCharacters() {
        String body = "x".repeat(60);
        assertEquals("SMS to 555: " + body, channel("SmsChannel").deliver("555", "ignored", body));
    }

    @Test
    @DisplayName("a text message of 61 characters is cut to 57 and ends with ...")
    void sixtyOneCharacters() {
        assertEquals(
                "SMS to 555: " + "x".repeat(57) + "...",
                channel("SmsChannel").deliver("555", "ignored", "x".repeat(61)));
    }

    @Test
    @DisplayName("a promo push names the discount and the drink")
    void promoPush() {
        assertEquals("PUSH to ana: 15% off Latte today", promo(channel("PushChannel"), "Latte", 15).send("ana"));
    }

    @Test
    @DisplayName("a notification refuses to be built without a channel")
    void needsAChannel() {
        assertThrows(NullPointerException.class, () -> orderReady(null, 1));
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
