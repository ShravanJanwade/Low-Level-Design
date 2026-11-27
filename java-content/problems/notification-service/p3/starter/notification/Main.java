package notification;

import java.util.List;
import java.util.Map;
import java.util.Set;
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
import notification.service.NotificationService;

/** Runs parts 1 and 2: three people subscribe to order updates on the channels they chose, and one publish reaches them all. */
public final class Main {
    public static void main(String[] args) {
        EmailProvider email = new EmailProvider();
        SmsProvider sms = new SmsProvider();
        PushProvider push = new PushProvider();
        NotificationService service = new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms), new PushChannel(push)));
        service.defineTemplate("orders", "Order {orderId} shipped", "Hi {name}, order {orderId} is on its way.");

        User ana = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100"));
        User ben = new User("u2", "Ben", Map.of(ChannelType.PUSH, "device-ben"));
        User cy = new User("u3", "Cy", Map.of(ChannelType.EMAIL, "cy@example.com"));
        service.subscribe(ana, "orders", Set.of(ChannelType.SMS, ChannelType.EMAIL));
        service.subscribe(ben, "orders", Set.of(ChannelType.PUSH));
        try {
            service.subscribe(cy, "orders", Set.of(ChannelType.SMS));
        } catch (MissingContactException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
        service.subscribe(cy, "orders", Set.of(ChannelType.EMAIL));

        PublishResult result = service.publish("orders", Map.of("orderId", "1042"));
        System.out.println("Delivered " + result.delivered() + " messages");
        email.sent().forEach(line -> System.out.println("email  " + line));
        sms.sent().forEach(line -> System.out.println("sms    " + line));
        push.sent().forEach(line -> System.out.println("push   " + line));
        try {
            service.publish("orders", Map.of());
        } catch (IllegalArgumentException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }
}
