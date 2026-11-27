package notification;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import notification.channel.EmailChannel;
import notification.channel.FallbackChannel;
import notification.channel.RetryingChannel;
import notification.channel.Sleeper;
import notification.channel.SmsChannel;
import notification.model.ChannelType;
import notification.model.PublishResult;
import notification.model.User;
import notification.provider.EmailProvider;
import notification.provider.SmsProvider;
import notification.service.NotificationService;

/** The fallback extension: when the text gateway stays down after its retries, the message goes by email instead. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        Sleeper sleeper = clock::advance;
        EmailProvider email = new EmailProvider();
        SmsProvider sms = new SmsProvider();
        RetryingChannel texts = new RetryingChannel(new SmsChannel(sms), 3, Duration.ofSeconds(1), sleeper);
        NotificationService service = new NotificationService(List.of(new FallbackChannel(texts, new EmailChannel(email))));
        service.defineTemplate("security", "New sign-in", "Hi {name}, someone signed in to your account.");
        service.subscribe(new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100")),
                "security", Set.of(ChannelType.SMS));

        sms.failNext(3);
        PublishResult result = service.publish("security", Map.of());

        System.out.println("Delivered " + result.delivered() + ", failed " + result.failures() + ", after " + clock.instant());
        System.out.println("texts sent: " + sms.sent().size());
        email.sent().forEach(line -> System.out.println("email  " + line));
    }
}
