package notification.channel;

import java.util.Objects;
import notification.exception.DeliveryException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Tries a primary channel and, if it fails for good, delivers through a backup channel instead. */
public final class FallbackChannel implements Channel {
    private final Channel primary;
    private final Channel backup;

    public FallbackChannel(Channel primary, Channel backup) {
        this.primary = Objects.requireNonNull(primary, "primary");
        this.backup = Objects.requireNonNull(backup, "backup");
    }

    /** It stands in for the primary channel, so the service files it under the primary's type. */
    @Override
    public ChannelType type() {
        return primary.type();
    }

    @Override
    public void send(User user, Message message) {
        try {
            primary.send(user, message);
        } catch (DeliveryException primaryFailed) {
            backup.send(user, message);
        }
    }
}
