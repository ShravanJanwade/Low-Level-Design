package notification.service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import notification.channel.Channel;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.PublishResult;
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

    /** Part 2: the template every message on this topic is built from, replacing any earlier one. */
    public void defineTemplate(String topic, String subject, String body) {
        throw new UnsupportedOperationException("Part 2: remember the topic's template");
    }

    /** Part 2: the user wants this topic's messages on these channels, replacing any earlier choice. */
    public void subscribe(User user, String topic, Set<ChannelType> channels) {
        throw new UnsupportedOperationException("Part 2: check the user's addresses, then remember the subscription");
    }

    /** Part 2: the user no longer wants this topic's messages. */
    public void unsubscribe(String userId, String topic) {
        throw new UnsupportedOperationException("Part 2: forget the subscription");
    }

    /** Part 2: fills in the topic's template for each subscriber and sends it on each channel they chose. */
    public PublishResult publish(String topic, Map<String, String> values) {
        throw new UnsupportedOperationException("Part 2: render the template per subscriber and send it");
    }

    private Channel channelFor(ChannelType type) {
        Channel channel = channels.get(Objects.requireNonNull(type, "type"));
        if (channel == null) {
            throw new IllegalArgumentException("This service has no " + type + " channel");
        }
        return channel;
    }
}
