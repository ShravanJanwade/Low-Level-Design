package notification.exception;

import notification.model.ChannelType;

/** Thrown when a user has no address for a channel, such as no phone number for a text message. */
public final class MissingContactException extends RuntimeException {
    public MissingContactException(String userId, ChannelType channel) {
        super(userId + " has no address for " + channel);
    }
}
