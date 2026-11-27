package notification.channel;

import java.util.Objects;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.PushProvider;

/** Adapts the push provider: the subject becomes the notification's title. */
public final class PushChannel implements Channel {
    private final PushProvider provider;

    public PushChannel(PushProvider provider) {
        this.provider = Objects.requireNonNull(provider, "provider");
    }

    @Override
    public ChannelType type() {
        return ChannelType.PUSH;
    }

    @Override
    public void send(User user, Message message) {
        String device = user.addressFor(ChannelType.PUSH).orElseThrow(() -> new MissingContactException(user.id(), ChannelType.PUSH));
        provider.push(device, message.subject(), message.body());
    }
}
