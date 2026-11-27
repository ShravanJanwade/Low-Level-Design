package dailygrind.alerts;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("NotifierRegistry")
class NotifierRegistryTest {
    @Test
    @DisplayName("the standard registry knows email, push and sms")
    void standardChannels() {
        NotifierRegistry registry = Channels.standard();

        assertEquals(Set.of("email", "push", "sms"), Set.copyOf(registry.channels()));
    }

    @Test
    @DisplayName("an alert goes out on the channel the customer chose")
    void chosenChannel() {
        ReadyAlerts alerts = new ReadyAlerts(Channels.standard(), Map.of("Maya", "email"));

        assertEquals("Email to Maya: Your latte is ready", alerts.drinkReady("Maya", "latte"));
    }

    @Test
    @DisplayName("an unknown channel is rejected, and the message names the known channels")
    void unknownChannel() {
        NotifierRegistry registry = Channels.standard();

        IllegalArgumentException e =
                assertThrows(IllegalArgumentException.class, () -> registry.notifierFor("fax"));

        assertTrue(
                e.getMessage().contains("[email, push, sms]"),
                "Name the known channels in the message: " + e.getMessage());
    }

    @Test
    @DisplayName("a new channel plugs in with one register call, and ReadyAlerts uses it")
    void newChannel() {
        NotifierRegistry registry = Channels.standard();
        registry.register("pigeon", (customer, text) -> "Pigeon to " + customer + ": " + text);
        ReadyAlerts alerts = new ReadyAlerts(registry, Map.of("Maya", "pigeon"));

        String sent = alerts.drinkReady("Maya", "latte");

        assertEquals("Pigeon to Maya: Your latte is ready", sent);
    }
}
