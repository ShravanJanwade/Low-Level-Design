package notification.channel;

import java.time.Duration;
import java.util.Objects;
import notification.exception.DeliveryException;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Wraps another channel and tries again when a delivery fails, waiting twice as long before each new attempt. */
public final class RetryingChannel implements Channel {
    private final Channel inner;
    private final int maxAttempts;
    private final Duration firstDelay;
    private final Sleeper sleeper;

    public RetryingChannel(Channel inner, int maxAttempts, Duration firstDelay, Sleeper sleeper) {
        this.inner = Objects.requireNonNull(inner, "inner");
        this.firstDelay = Objects.requireNonNull(firstDelay, "firstDelay");
        this.sleeper = Objects.requireNonNull(sleeper, "sleeper");
        if (maxAttempts < 1) {
            throw new IllegalArgumentException("At least one attempt is needed: " + maxAttempts);
        }
        if (firstDelay.isNegative()) {
            throw new IllegalArgumentException("A delay cannot be negative: " + firstDelay);
        }
        this.maxAttempts = maxAttempts;
    }

    @Override
    public ChannelType type() {
        return inner.type();
    }

    /** Tries up to maxAttempts times. Only DeliveryException is retried; the last one is thrown if every attempt fails. */
    @Override
    public void send(User user, Message message) {
        Duration delay = firstDelay;
        for (int attempt = 1; ; attempt++) {
            try {
                inner.send(user, message);
                return;
            } catch (DeliveryException failure) {
                if (attempt == maxAttempts) {
                    throw failure;
                }
                sleeper.sleep(delay);
                delay = delay.multipliedBy(2);
            }
        }
    }
}
