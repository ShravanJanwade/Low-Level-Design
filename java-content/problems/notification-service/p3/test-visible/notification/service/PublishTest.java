package notification.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import notification.channel.EmailChannel;
import notification.channel.PushChannel;
import notification.channel.SmsChannel;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.PublishResult;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.PushProvider;
import notification.provider.SmsProvider;

@DisplayName("NotificationService topics and templates, part 2")
class PublishTest {
    private static final User ANA = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100"));
    private static final User BEN = new User("u2", "Ben", Map.of(ChannelType.PUSH, "device-ben"));

    private final EmailProvider email = new EmailProvider();
    private final SmsProvider sms = new SmsProvider();
    private final PushProvider push = new PushProvider();
    private final NotificationService service =
            new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms), new PushChannel(push)));

    @Test
    @DisplayName("publish sends the topic's message to every subscriber on every channel they chose")
    void reachesEverySubscriber() {
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL, ChannelType.SMS));
        service.subscribe(BEN, "orders", Set.of(ChannelType.PUSH));

        PublishResult result = service.publish("orders", Map.of());

        assertEquals(new PublishResult(3, List.of()), result);
        assertEquals(List.of("ana@example.com | Shipped | On its way."), email.sent());
        assertEquals(List.of("+1-555-0100 | Shipped: On its way."), sms.sent());
        assertEquals(List.of("device-ben | Shipped | On its way."), push.sent());
    }

    @Test
    @DisplayName("placeholders are filled from the values, and {name} from each subscriber")
    void fillsPlaceholders() {
        service.defineTemplate("orders", "Order {orderId} shipped", "Hi {name}, order {orderId} is on its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));

        service.publish("orders", Map.of("orderId", "1042"));

        assertEquals(List.of("ana@example.com | Order 1042 shipped | Hi Ana, order 1042 is on its way."), email.sent());
    }

    @Test
    @DisplayName("a placeholder without a value is refused, and nothing is sent")
    void missingValue() {
        service.defineTemplate("orders", "Order {orderId} shipped", "Hi {name}.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));

        assertThrows(IllegalArgumentException.class, () -> service.publish("orders", Map.of()));
        assertEquals(List.of(), email.sent());
    }

    @Test
    @DisplayName("subscribing on a channel the user has no address for is refused with MissingContactException")
    void subscribeNeedsAddress() {
        assertThrows(MissingContactException.class, () -> service.subscribe(BEN, "orders", Set.of(ChannelType.SMS)));
    }

    @Test
    @DisplayName("an unsubscribed user gets nothing more")
    void unsubscribe() {
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));
        service.unsubscribe("u1", "orders");

        assertEquals(0, service.publish("orders", Map.of()).delivered());
        assertEquals(List.of(), email.sent());
    }

    @Test
    @DisplayName("subscribers hear in the order they subscribed, each on email, then text, then push")
    void deliveryOrder() {
        List<String> log = new java.util.ArrayList<>();
        NotificationService recording = new NotificationService(List.of(
                new RecordingChannel(ChannelType.EMAIL, log), new RecordingChannel(ChannelType.SMS, log), new RecordingChannel(ChannelType.PUSH, log)));
        User cy = new User("u3", "Cy", Map.of(ChannelType.EMAIL, "cy@example.com", ChannelType.PUSH, "device-cy"));
        recording.defineTemplate("news", "News", "Hello.");
        recording.subscribe(cy, "news", Set.of(ChannelType.PUSH, ChannelType.EMAIL));
        recording.subscribe(ANA, "news", Set.of(ChannelType.SMS, ChannelType.EMAIL));

        recording.publish("news", Map.of());

        assertEquals(List.of("u3 EMAIL", "u3 PUSH", "u1 EMAIL", "u1 SMS"), log);
    }

    /** A channel that only writes down who it was asked to reach. */
    private record RecordingChannel(ChannelType type, List<String> log) implements notification.channel.Channel {
        @Override
        public void send(User user, notification.model.Message message) {
            log.add(user.id() + " " + type);
        }
    }
}
