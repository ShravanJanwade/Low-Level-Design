package notification.channel;

import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.SmsProvider;

/** Adapts the text message gateway: the subject and body travel as one text of at most 160 characters. */
public final class SmsChannel implements Channel {

    public SmsChannel(SmsProvider provider) {
        throw new UnsupportedOperationException("Part 1: keep the provider");
    }

    @Override
    public ChannelType type() {
        throw new UnsupportedOperationException("Part 1: this is the SMS channel");
    }

    @Override
    public void send(User user, Message message) {
        throw new UnsupportedOperationException("Part 1: send \"subject: body\", cut to 160 characters");
    }
}
