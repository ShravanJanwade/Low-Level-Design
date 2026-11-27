package notification.channel;

import java.util.Objects;
import notification.exception.MissingContactException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;
import notification.provider.ChatProvider;

/** Adapts the chat provider: the subject is shown in bold above the body. */
public final class ChatChannel implements Channel {
    private final ChatProvider provider;

    public ChatChannel(ChatProvider provider) {
        this.provider = Objects.requireNonNull(provider, "provider");
    }

    @Override
    public ChannelType type() {
        return ChannelType.CHAT;
    }

    @Override
    public void send(User user, Message message) {
        String handle = user.addressFor(ChannelType.CHAT).orElseThrow(() -> new MissingContactException(user.id(), ChannelType.CHAT));
        provider.postMessage(handle, "**" + message.subject() + "** " + message.body());
    }
}
