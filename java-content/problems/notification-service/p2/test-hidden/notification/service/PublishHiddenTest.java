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
import notification.model.ChannelType;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.PushProvider;
import notification.provider.SmsProvider;

@DisplayName("NotificationService topics and templates, part 2, hidden cases")
class PublishHiddenTest {
    private static final User ANA = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100"));

    private final EmailProvider email = new EmailProvider();
    private final SmsProvider sms = new SmsProvider();
    private final NotificationService service =
            new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms), new PushChannel(new PushProvider())));

    @Test
    @DisplayName("publishing a topic with no template is refused")
    void noTemplate() {
        assertThrows(IllegalArgumentException.class, () -> service.publish("orders", Map.of()));
    }

    @Test
    @DisplayName("a topic nobody follows delivers nothing")
    void noSubscribers() {
        service.defineTemplate("orders", "Shipped", "On its way.");

        assertEquals(0, service.publish("orders", Map.of()).delivered());
    }

    @Test
    @DisplayName("subscribing again replaces the channels chosen before")
    void resubscribe() {
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));
        service.subscribe(ANA, "orders", Set.of(ChannelType.SMS));

        service.publish("orders", Map.of());

        assertEquals(List.of(), email.sent());
        assertEquals(1, sms.sent().size());
    }

    @Test
    @DisplayName("an empty set of channels is refused")
    void noChannels() {
        assertThrows(IllegalArgumentException.class, () -> service.subscribe(ANA, "orders", Set.of()));
    }

    @Test
    @DisplayName("defining a template again replaces it")
    void redefineTemplate() {
        service.defineTemplate("orders", "Old", "Old body.");
        service.defineTemplate("orders", "New", "New body.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));

        service.publish("orders", Map.of());

        assertEquals(List.of("ana@example.com | New | New body."), email.sent());
    }

    @Test
    @DisplayName("a value used twice is filled in both places, and text without placeholders is sent as written")
    void repeatedPlaceholder() {
        service.defineTemplate("orders", "Plain subject", "{code} and again {code}.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));

        service.publish("orders", Map.of("code", "X7"));

        assertEquals(List.of("ana@example.com | Plain subject | X7 and again X7."), email.sent());
    }

    @Test
    @DisplayName("topics are separate: a publish reaches only that topic's subscribers")
    void topicsAreSeparate() {
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.defineTemplate("news", "News", "Hello.");
        service.subscribe(ANA, "news", Set.of(ChannelType.EMAIL));

        assertEquals(0, service.publish("orders", Map.of()).delivered());
        assertEquals(1, service.publish("news", Map.of()).delivered());
    }

    @Test
    @DisplayName("a value with special characters is sent exactly as given")
    void specialCharacters() {
        service.defineTemplate("orders", "Total", "You paid {amount}.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL));

        service.publish("orders", Map.of("amount", "$12.50 \\ {cash}"));

        assertEquals(List.of("ana@example.com | Total | You paid $12.50 \\ {cash}."), email.sent());
    }

    @Test
    @DisplayName("unsubscribing someone who never subscribed changes nothing")
    void unsubscribeStranger() {
        service.unsubscribe("u9", "orders");

        service.defineTemplate("orders", "Shipped", "On its way.");
        assertEquals(0, service.publish("orders", Map.of()).delivered());
    }
}
