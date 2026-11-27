package notification;

import java.util.List;
import java.util.Map;
import java.util.Set;
import notification.channel.ChatChannel;
import notification.channel.EmailChannel;
import notification.model.ChannelType;
import notification.model.User;
import notification.provider.ChatProvider;
import notification.provider.EmailProvider;
import notification.service.NotificationService;

/** The chat extension: a fourth channel joins without any change to NotificationService. */
public final class Main {
    public static void main(String[] args) {
        EmailProvider email = new EmailProvider();
        ChatProvider chat = new ChatProvider();
        NotificationService service = new NotificationService(List.of(new EmailChannel(email), new ChatChannel(chat)));
        service.defineTemplate("deploys", "Deploy {version} done", "Hi {name}, version {version} is live.");

        User ana = new User("u1", "Ana", Map.of(ChannelType.EMAIL, "ana@example.com", ChannelType.CHAT, "@ana"));
        service.subscribe(ana, "deploys", Set.of(ChannelType.CHAT, ChannelType.EMAIL));
        System.out.println("Delivered " + service.publish("deploys", Map.of("version", "2.4.1")).delivered());

        email.sent().forEach(line -> System.out.println("email  " + line));
        chat.posted().forEach(line -> System.out.println("chat   " + line));
    }
}
