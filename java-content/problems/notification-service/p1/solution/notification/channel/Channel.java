package notification.channel;

import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** One way to reach a user. Each channel turns a message into a call on its provider. Leave this file as it is. */
public interface Channel {
    ChannelType type();

    /** Sends the message to the user's address for this channel. */
    void send(User user, Message message);
}
