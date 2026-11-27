package notification;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Set;
import notification.channel.EmailChannel;
import notification.channel.PushChannel;
import notification.channel.RateLimitedChannel;
import notification.channel.RetryingChannel;
import notification.channel.Sleeper;
import notification.channel.SmsChannel;
import notification.model.ChannelType;
import notification.model.PublishResult;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.PushProvider;
import notification.provider.SmsProvider;
import notification.service.NotificationService;

/** Runs all three parts: one publish meets a flaky email provider, a flaky text gateway and a rate limit. */
public final class Main {
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm:ss.SSS");

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        Sleeper sleeper = duration -> {
            System.out.println(time(clock) + " waiting " + duration.toMillis() + " ms");
            clock.advance(duration);
        };
        EmailProvider email = new EmailProvider();
        SmsProvider sms = new SmsProvider();
        PushProvider push = new PushProvider();
        NotificationService service = new NotificationService(List.of(
                new RetryingChannel(new EmailChannel(email), 2, Duration.ofMillis(500), sleeper),
                new RetryingChannel(new RateLimitedChannel(new SmsChannel(sms), 1, clock, sleeper), 3, Duration.ofSeconds(1), sleeper),
                new PushChannel(push)));
        service.defineTemplate("orders", "Order {orderId} shipped", "Hi {name}, order {orderId} is on its way.");

        service.subscribe(new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100")),
                "orders", Set.of(ChannelType.EMAIL, ChannelType.SMS));
        service.subscribe(new User("u2", "Ben", Map.of(ChannelType.SMS, "+1-555-0101")), "orders", Set.of(ChannelType.SMS));
        service.subscribe(new User("u3", "Cy", Map.of(ChannelType.EMAIL, "cy@example.com")), "orders", Set.of(ChannelType.EMAIL));

        email.failNext(2);
        sms.failNext(1);
        PublishResult result = service.publish("orders", Map.of("orderId", "1042"));

        System.out.println(time(clock) + " delivered " + result.delivered() + ", failed " + result.failures());
        email.sent().forEach(line -> System.out.println("email  " + line));
        sms.sent().forEach(line -> System.out.println("sms    " + line));
    }

    private static String time(ManualClock clock) {
        return TIME.format(LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC));
    }
}
