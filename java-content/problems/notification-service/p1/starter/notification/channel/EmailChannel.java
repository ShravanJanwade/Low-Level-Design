package notification.channel;

import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.EmailProvider;

/** Adapts the email provider to the Channel interface: one message becomes one email. */
public final class EmailChannel implements Channel {

    public EmailChannel(EmailProvider provider) {
        throw new UnsupportedOperationException("Part 1: keep the provider");
    }

    @Override
    public ChannelType type() {
        throw new UnsupportedOperationException("Part 1: this is the EMAIL channel");
    }

    @Override
    public void send(User user, Message message) {
        throw new UnsupportedOperationException("Part 1: send an email to the user's email address");
    }
}
