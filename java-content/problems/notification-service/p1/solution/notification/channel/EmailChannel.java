package notification.channel;

import java.util.Objects;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.EmailProvider;

/** Adapts the email provider to the Channel interface: one message becomes one email. */
public final class EmailChannel implements Channel {
    private final EmailProvider provider;

    public EmailChannel(EmailProvider provider) {
        this.provider = Objects.requireNonNull(provider, "provider");
    }

    @Override
    public ChannelType type() {
        return ChannelType.EMAIL;
    }

    @Override
    public void send(User user, Message message) {
        String address = user.addressFor(ChannelType.EMAIL).orElseThrow(() -> new MissingContactException(user.id(), ChannelType.EMAIL));
        provider.sendEmail(address, message.subject(), message.body());
    }
}
