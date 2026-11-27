package notification.channel;

import java.util.Objects;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.SmsProvider;

/** Adapts the text message gateway: the subject and body travel as one text of at most 160 characters. */
public final class SmsChannel implements Channel {
    private static final String CUT_MARK = "...";

    private final SmsProvider provider;

    public SmsChannel(SmsProvider provider) {
        this.provider = Objects.requireNonNull(provider, "provider");
    }

    @Override
    public ChannelType type() {
        return ChannelType.SMS;
    }

    @Override
    public void send(User user, Message message) {
        String phone = user.addressFor(ChannelType.SMS).orElseThrow(() -> new MissingContactException(user.id(), ChannelType.SMS));
        provider.sendText(phone, fit(message.subject() + ": " + message.body()));
    }

    /** The text as it is, or cut so that it ends in "..." and fills exactly the limit. */
    private static String fit(String text) {
        if (text.length() <= SmsProvider.MAX_LENGTH) {
            return text;
        }
        return text.substring(0, SmsProvider.MAX_LENGTH - CUT_MARK.length()) + CUT_MARK;
    }
}
