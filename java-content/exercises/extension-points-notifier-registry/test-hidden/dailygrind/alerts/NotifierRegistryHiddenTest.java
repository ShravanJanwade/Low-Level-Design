package dailygrind.alerts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("NotifierRegistry, hidden cases")
class NotifierRegistryHiddenTest {
    @Test
    @DisplayName("registering the same channel twice is rejected")
    void duplicateChannel() {
        NotifierRegistry registry = new NotifierRegistry();
        registry.register("sms", new SmsNotifier());

        assertThrows(
                IllegalArgumentException.class, () -> registry.register("sms", new EmailNotifier()));
    }

    @Test
    @DisplayName("a blank channel name is rejected")
    void blankName() {
        NotifierRegistry registry = new NotifierRegistry();

        assertThrows(IllegalArgumentException.class, () -> registry.register(" ", new SmsNotifier()));
    }

    @Test
    @DisplayName("channels() lists the names in alphabetical order")
    void alphabetical() {
        NotifierRegistry registry = new NotifierRegistry();
        registry.register("sms", new SmsNotifier());
        registry.register("email", new EmailNotifier());
        registry.register("push", new PushNotifier());

        assertEquals(List.of("email", "push", "sms"), List.copyOf(registry.channels()));
    }

    @Test
    @DisplayName("a customer who chose no channel gets an SMS")
    void defaultChannel() {
        ReadyAlerts alerts = new ReadyAlerts(Channels.standard(), Map.of());

        assertEquals("SMS to Ada: Your tea is ready", alerts.drinkReady("Ada", "tea"));
    }

    @Test
    @DisplayName("the standard push channel formats its own message")
    void pushFormat() {
        Notifier push = Channels.standard().notifierFor("push");

        assertEquals("Push to Sam: Your mocha is ready", push.send("Sam", "Your mocha is ready"));
    }
}
