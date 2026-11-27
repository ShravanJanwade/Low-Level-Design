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

@DisplayName("NotificationService, part 1")
class NotificationServiceTest {
    private static final User ANA = new User("u1", "Ana",
            Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100", ChannelType.PUSH, "device-ana"));
    private static final Message SHIPPED = new Message("Order shipped", "It arrives on Thursday.");

    private final EmailProvider email = new EmailProvider();
    private final SmsProvider sms = new SmsProvider();
    private final PushProvider push = new PushProvider();
    private final NotificationService service =
            new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms), new PushChannel(push)));

    @Test
    @DisplayName("an email goes to the user's email address with its subject and body")
    void email() {
        service.send(ANA, SHIPPED, ChannelType.EMAIL);

        assertEquals(List.of("ana@example.com | Order shipped | It arrives on Thursday."), email.sent());
    }

    @Test
    @DisplayName("a text message carries the subject and the body in one text")
    void sms() {
        service.send(ANA, SHIPPED, ChannelType.SMS);

        assertEquals(List.of("+1-555-0100 | Order shipped: It arrives on Thursday."), sms.sent());
    }

    @Test
    @DisplayName("a long text is cut to 160 characters, ending in three dots")
    void longSms() {
        Message longMessage = new Message("Update", "x".repeat(200));

        service.send(ANA, longMessage, ChannelType.SMS);

        String text = sms.sent().get(0).substring("+1-555-0100 | ".length());
        assertEquals(160, text.length());
        assertEquals("Update: " + "x".repeat(149) + "...", text);
    }

    @Test
    @DisplayName("a push goes to the user's device, with the subject as its title")
    void push() {
        service.send(ANA, SHIPPED, ChannelType.PUSH);

        assertEquals(List.of("device-ana | Order shipped | It arrives on Thursday."), push.sent());
    }

    @Test
    @DisplayName("a user with no phone number cannot get a text: MissingContactException, and nothing is sent")
    void missingPhone() {
        User ben = new User("u2", "Ben", Map.of(ChannelType.EMAIL, "ben@example.com"));

        assertThrows(MissingContactException.class, () -> service.send(ben, SHIPPED, ChannelType.SMS));
        assertEquals(List.of(), sms.sent());
    }

    @Test
    @DisplayName("a channel the service was not given is refused with IllegalArgumentException")
    void unknownChannel() {
        NotificationService emailOnly = new NotificationService(List.of(new EmailChannel(email)));

        assertThrows(IllegalArgumentException.class, () -> emailOnly.send(ANA, SHIPPED, ChannelType.PUSH));
    }
}
