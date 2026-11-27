package notification.service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import notification.channel.Channel;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Sends messages to users through whichever channels it was given. It knows channels only by their interface. */
public final class NotificationService {
    private final Map<ChannelType, Channel> channels = new EnumMap<>(ChannelType.class);

    public NotificationService(List<Channel> channels) {
        for (Channel channel : channels) {
            if (this.channels.putIfAbsent(channel.type(), channel) != null) {
                throw new IllegalArgumentException("Two channels for " + channel.type());
            }
        }
    }

    /** Sends the message to the user on one channel. */
    public void send(User user, Message message, ChannelType type) {
        Objects.requireNonNull(user, "user");
        Objects.requireNonNull(message, "message");
        channelFor(type).send(user, message);
    }

    private Channel channelFor(ChannelType type) {
        Channel channel = channels.get(Objects.requireNonNull(type, "type"));
        if (channel == null) {
            throw new IllegalArgumentException("This service has no " + type + " channel");
        }
        return channel;
    }
}
