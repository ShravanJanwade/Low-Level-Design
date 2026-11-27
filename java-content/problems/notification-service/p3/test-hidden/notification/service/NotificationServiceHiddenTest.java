package notification.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import notification.channel.EmailChannel;
import notification.channel.PushChannel;
import notification.channel.SmsChannel;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.PushProvider;
import notification.provider.SmsProvider;

@DisplayName("NotificationService, part 1, hidden cases")
class NotificationServiceHiddenTest {
    private static final User ANA = new User("u1", "Ana",
            Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100", ChannelType.PUSH, "device-ana"));

    private final EmailProvider email = new EmailProvider();
    private final SmsProvider sms = new SmsProvider();
    private final PushProvider push = new PushProvider();
    private final NotificationService service =
            new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms), new PushChannel(push)));

    @Test
    @DisplayName("a text of exactly 160 characters is sent whole")
    void exactlyTheLimit() {
        Message message = new Message("Hi", "y".repeat(156));

        service.send(ANA, message, ChannelType.SMS);

        assertEquals("+1-555-0100 | Hi: " + "y".repeat(156), sms.sent().get(0));
    }

    @Test
    @DisplayName("sending on one channel never touches the others")
    void oneChannelOnly() {
        service.send(ANA, new Message("Hi", "Hello"), ChannelType.PUSH);

        assertEquals(List.of(), email.sent());
        assertEquals(List.of(), sms.sent());
        assertEquals(1, push.sent().size());
    }

    @Test
    @DisplayName("the service refuses two channels of the same type")
    void duplicateChannel() {
        assertThrows(IllegalArgumentException.class,
                () -> new NotificationService(List.of(new EmailChannel(email), new EmailChannel(new EmailProvider()))));
    }

    @Test
    @DisplayName("each channel reports its own type")
    void channelTypes() {
        assertEquals(ChannelType.EMAIL, new EmailChannel(email).type());
        assertEquals(ChannelType.SMS, new SmsChannel(sms).type());
        assertEquals(ChannelType.PUSH, new PushChannel(push).type());
    }

    @Test
    @DisplayName("a user with no email or device is refused on those channels too")
    void missingEmailAndDevice() {
        User cy = new User("u3", "Cy", Map.of(ChannelType.SMS, "+1-555-0199"));
        Message hello = new Message("Hi", "Hello");

        assertThrows(MissingContactException.class, () -> service.send(cy, hello, ChannelType.EMAIL));
        assertThrows(MissingContactException.class, () -> service.send(cy, hello, ChannelType.PUSH));
        assertEquals(List.of(), email.sent());
        assertEquals(List.of(), push.sent());
    }

    @Test
    @DisplayName("sending needs a user, a message and a channel type")
    void nullArguments() {
        Message hello = new Message("Hi", "Hello");

        assertThrows(NullPointerException.class, () -> service.send(null, hello, ChannelType.EMAIL));
        assertThrows(NullPointerException.class, () -> service.send(ANA, null, ChannelType.EMAIL));
        assertThrows(NullPointerException.class, () -> service.send(ANA, hello, null));
    }
}
