package notification;

import java.util.List;
import java.util.Map;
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
import notification.service.NotificationService;

/** Runs part 1: one message sent three ways, and a text refused because the user gave no phone number. */
public final class Main {
    public static void main(String[] args) {
        EmailProvider email = new EmailProvider();
        SmsProvider sms = new SmsProvider();
        PushProvider push = new PushProvider();
        NotificationService service = new NotificationService(List.of(new EmailChannel(email), new SmsChannel(sms), new PushChannel(push)));

        User ana = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.SMS, "+1-555-0100", ChannelType.PUSH, "device-ana"));
        User ben = new User("u2", "Ben", Map.of(ChannelType.EMAIL, "ben@example.com"));
        Message shipped = new Message("Order 1042 shipped", "Your order is on its way and should arrive on Thursday.");

        for (ChannelType type : ChannelType.values()) {
            service.send(ana, shipped, type);
        }
        try {
            service.send(ben, shipped, ChannelType.SMS);
        } catch (MissingContactException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }

        email.sent().forEach(line -> System.out.println("email  " + line));
        sms.sent().forEach(line -> System.out.println("sms    " + line));
        push.sent().forEach(line -> System.out.println("push   " + line));
    }
}
