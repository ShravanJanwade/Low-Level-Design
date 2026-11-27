package notification.channel;

import java.time.Duration;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Wraps another channel and tries again when a delivery fails, waiting twice as long before each new attempt. */
public final class RetryingChannel implements Channel {

    public RetryingChannel(Channel inner, int maxAttempts, Duration firstDelay, Sleeper sleeper) {
        throw new UnsupportedOperationException("Part 3: keep the wrapped channel and the retry settings");
    }

    @Override
    public ChannelType type() {
        throw new UnsupportedOperationException("Part 3: the wrapped channel's type");
    }

    @Override
    public void send(User user, Message message) {
        throw new UnsupportedOperationException("Part 3: try, and on DeliveryException wait and try again");
    }
}
