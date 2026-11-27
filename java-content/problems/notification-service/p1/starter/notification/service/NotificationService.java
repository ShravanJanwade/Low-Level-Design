package notification.service;

import java.util.List;
import notification.channel.Channel;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Sends messages to users through whichever channels it was given. It knows channels only by their interface. */
public final class NotificationService {

    public NotificationService(List<Channel> channels) {
        throw new UnsupportedOperationException("Part 1: keep one channel per type; refuse two of the same type");
    }

    /** Sends the message to the user on one channel. */
    public void send(User user, Message message, ChannelType type) {
        throw new UnsupportedOperationException("Part 1: find the channel for this type and send");
    }
}
