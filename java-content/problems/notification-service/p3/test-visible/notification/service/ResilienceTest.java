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
import notification.channel.RateLimitedChannel;
import notification.channel.RetryingChannel;
import notification.channel.Sleeper;
import notification.channel.SmsChannel;
import notification.exception.DeliveryException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.PublishResult;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.SmsProvider;

@DisplayName("Retries and rate limits, part 3")
class ResilienceTest {
    private static final User ANA = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100"));
    private static final Message HELLO = new Message("Hi", "Hello");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final List<Duration> waits = new ArrayList<>();
    /** Records each wait and moves the clock instead of really waiting. */
    private final Sleeper sleeper = duration -> {
        waits.add(duration);
        clock.advance(duration);
    };
    private final EmailProvider email = new EmailProvider();
    private final SmsProvider sms = new SmsProvider();

    @Test
    @DisplayName("a failed send is retried after one second, then after two, and then gets through")
    void retriesWithBackoff() {
        email.failNext(2);
        RetryingChannel channel = new RetryingChannel(new EmailChannel(email), 3, Duration.ofSeconds(1), sleeper);

        channel.send(ANA, HELLO);

        assertEquals(1, email.sent().size());
        assertEquals(List.of(Duration.ofSeconds(1), Duration.ofSeconds(2)), waits);
    }

    @Test
    @DisplayName("when every attempt fails, the last failure is thrown and nothing is sent")
    void givesUp() {
        email.failNext(3);
        RetryingChannel channel = new RetryingChannel(new EmailChannel(email), 3, Duration.ofSeconds(1), sleeper);

        assertThrows(DeliveryException.class, () -> channel.send(ANA, HELLO));
        assertEquals(List.of(), email.sent());
        assertEquals(List.of(Duration.ofSeconds(1), Duration.ofSeconds(2)), waits);
    }

    @Test
    @DisplayName("a channel over its limit waits for the next second before sending")
    void waitsForNextSecond() {
        clock.advance(Duration.ofMillis(250));
        RateLimitedChannel channel = new RateLimitedChannel(new SmsChannel(sms), 2, clock, sleeper);

        channel.send(ANA, HELLO);
        channel.send(ANA, HELLO);
        channel.send(ANA, HELLO);

        assertEquals(3, sms.sent().size());
        assertEquals(List.of(Duration.ofMillis(750)), waits);
        assertEquals(Instant.parse("2026-03-02T09:00:01Z"), clock.instant());
    }

    @Test
    @DisplayName("each channel has its own limit")
    void limitsArePerChannel() {
        RateLimitedChannel emails = new RateLimitedChannel(new EmailChannel(email), 1, clock, sleeper);
        RateLimitedChannel texts = new RateLimitedChannel(new SmsChannel(sms), 1, clock, sleeper);

        emails.send(ANA, HELLO);
        texts.send(ANA, HELLO);

        assertEquals(List.of(), waits);
    }

    @Test
    @DisplayName("retries count against the rate limit")
    void retriesCountAgainstLimit() {
        sms.failNext(1);
        RetryingChannel channel =
                new RetryingChannel(new RateLimitedChannel(new SmsChannel(sms), 1, clock, sleeper), 2, Duration.ofMillis(200), sleeper);

        channel.send(ANA, HELLO);

        assertEquals(List.of(Duration.ofMillis(200), Duration.ofMillis(800)), waits);
        assertEquals(1, sms.sent().size());
    }

    @Test
    @DisplayName("publish reports a delivery that failed for good, and still makes the others")
    void publishReportsFailures() {
        NotificationService service = new NotificationService(List.of(
                new RetryingChannel(new EmailChannel(email), 2, Duration.ofSeconds(1), sleeper), new SmsChannel(sms)));
        User ben = new User("u2", "Ben", Map.of(ChannelType.EMAIL, "ben@example.com"));
        service.defineTemplate("orders", "Shipped", "On its way.");
        service.subscribe(ANA, "orders", Set.of(ChannelType.EMAIL, ChannelType.SMS));
        service.subscribe(ben, "orders", Set.of(ChannelType.EMAIL));
        email.failNext(2);

        PublishResult result = service.publish("orders", Map.of());

        assertEquals(new PublishResult(2, List.of("u1 by EMAIL: email provider unavailable")), result);
        assertEquals(List.of("ben@example.com | Shipped | On its way."), email.sent());
        assertEquals(1, sms.sent().size());
    }
}
