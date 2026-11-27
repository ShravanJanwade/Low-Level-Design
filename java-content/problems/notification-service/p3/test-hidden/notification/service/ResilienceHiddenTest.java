package notification.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import notification.ManualClock;
import notification.channel.EmailChannel;
import notification.channel.PushChannel;
import notification.channel.RateLimitedChannel;
import notification.channel.RetryingChannel;
import notification.channel.Sleeper;
import notification.channel.SmsChannel;
import notification.exception.DeliveryException;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.PublishResult;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.PushProvider;
import notification.provider.SmsProvider;

@DisplayName("Retries and rate limits, part 3, hidden cases")
class ResilienceHiddenTest {
    private static final User ANA = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100"));
    private static final Message HELLO = new Message("Hi", "Hello");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final List<Duration> waits = new ArrayList<>();
    private final Sleeper sleeper = duration -> {
        waits.add(duration);
        clock.advance(duration);
    };
    private final EmailProvider email = new EmailProvider();
    private final SmsProvider sms = new SmsProvider();

    @Test
    @DisplayName("a missing address is never retried")
    void missingAddressNotRetried() {
        User ben = new User("u2", "Ben", Map.of(ChannelType.SMS, "+1-555-0101"));
        RetryingChannel channel = new RetryingChannel(new EmailChannel(email), 3, Duration.ofSeconds(1), sleeper);

        assertThrows(MissingContactException.class, () -> channel.send(ben, HELLO));
        assertEquals(List.of(), waits);
    }

    @Test
    @DisplayName("one attempt means no retry and no wait")
    void singleAttempt() {
        email.failNext(1);
        RetryingChannel channel = new RetryingChannel(new EmailChannel(email), 1, Duration.ofSeconds(1), sleeper);

        assertThrows(DeliveryException.class, () -> channel.send(ANA, HELLO));
        assertEquals(List.of(), waits);
    }

    @Test
    @DisplayName("the wait doubles each time: one, two, then four seconds")
    void doublingWaits() {
        email.failNext(3);
        RetryingChannel channel = new RetryingChannel(new EmailChannel(email), 4, Duration.ofSeconds(1), sleeper);

        channel.send(ANA, HELLO);

        assertEquals(List.of(Duration.ofSeconds(1), Duration.ofSeconds(2), Duration.ofSeconds(4)), waits);
        assertEquals(1, email.sent().size());
    }

    @Test
    @DisplayName("a new second brings a fresh allowance")
    void freshAllowance() {
        RateLimitedChannel channel = new RateLimitedChannel(new SmsChannel(sms), 2, clock, sleeper);
        clock.advance(Duration.ofMillis(100));
        channel.send(ANA, HELLO);
        clock.advance(Duration.ofMillis(800));
        channel.send(ANA, HELLO);
        clock.advance(Duration.ofMillis(200));

        channel.send(ANA, HELLO);
        channel.send(ANA, HELLO);

        assertEquals(List.of(), waits);
        assertEquals(4, sms.sent().size());
    }

    @Test
    @DisplayName("settings that make no sense are refused")
    void badSettings() {
        EmailChannel inner = new EmailChannel(email);

        assertThrows(IllegalArgumentException.class, () -> new RetryingChannel(inner, 0, Duration.ofSeconds(1), sleeper));
        assertThrows(IllegalArgumentException.class, () -> new RetryingChannel(inner, 3, Duration.ofSeconds(-1), sleeper));
        assertThrows(IllegalArgumentException.class, () -> new RateLimitedChannel(inner, 0, clock, sleeper));
    }

    @Test
    @DisplayName("a wrapped channel reports the type of the channel it wraps")
    void keepsType() {
        RetryingChannel channel =
                new RetryingChannel(new RateLimitedChannel(new PushChannel(new PushProvider()), 5, clock, sleeper), 2, Duration.ZERO, sleeper);

        assertEquals(ChannelType.PUSH, channel.type());
    }

    @Test
    @DisplayName("a publish with every provider healthy reports no failures")
    void healthyPublish() {
        NotificationService service = new NotificationService(List.of(
                new RetryingChannel(new EmailChannel(email), 3, Duration.ofSeconds(1), sleeper),
                new RetryingChannel(new SmsChannel(sms), 3, Duration.ofSeconds(1), sleeper)));
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL, ChannelType.SMS));

        assertEquals(new PublishResult(2, List.of()), service.publish("orders", Map.of()));
        assertEquals(List.of(), waits);
    }

    @Test
    @DisplayName("a failed text does not stop the same subscriber's email")
    void failureIsPerDelivery() {
        NotificationService service = new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms)));
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.SMS, ChannelType.EMAIL));
        sms.failNext(1);

        PublishResult result = service.publish("orders", Map.of());

        assertEquals(new PublishResult(1, List.of("u1 by SMS: text gateway unavailable")), result);
        assertEquals(1, email.sent().size());
    }
}
