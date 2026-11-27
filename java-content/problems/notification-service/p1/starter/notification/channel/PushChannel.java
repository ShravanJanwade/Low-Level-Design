package notification.channel;

import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.PushProvider;

/** Adapts the push provider: the subject becomes the notification's title. */
public final class PushChannel implements Channel {

    public PushChannel(PushProvider provider) {
        throw new UnsupportedOperationException("Part 1: keep the provider");
    }

    @Override
    public ChannelType type() {
        throw new UnsupportedOperationException("Part 1: this is the PUSH channel");
    }

    @Override
    public void send(User user, Message message) {
        throw new UnsupportedOperationException("Part 1: push to the user's device");
    }
}
