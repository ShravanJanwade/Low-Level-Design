package notification.channel;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Objects;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Wraps another channel and lets at most a fixed number of sends through in each second of clock time. */
public final class RateLimitedChannel implements Channel {
    private final Channel inner;
    private final int perSecond;
    private final Clock clock;
    private final Sleeper sleeper;
    private Instant windowStart = Instant.MIN;
    private int sentInWindow;

    public RateLimitedChannel(Channel inner, int perSecond, Clock clock, Sleeper sleeper) {
        this.inner = Objects.requireNonNull(inner, "inner");
        this.clock = Objects.requireNonNull(clock, "clock");
        this.sleeper = Objects.requireNonNull(sleeper, "sleeper");
        if (perSecond < 1) {
            throw new IllegalArgumentException("The limit must allow at least one send a second: " + perSecond);
        }
        this.perSecond = perSecond;
    }

    @Override
    public ChannelType type() {
        return inner.type();
    }

    /** Waits until the next second if this one is full. Every call counts, even one the provider then fails. */
    @Override
    public void send(User user, Message message) {
        waitForRoom();
        sentInWindow++;
        inner.send(user, message);
    }

    private void waitForRoom() {
        startNewWindowIfDue(clock.instant());
        if (sentInWindow < perSecond) {
            return;
        }
        Instant nextWindow = windowStart.plus(Duration.ofSeconds(1));
        sleeper.sleep(Duration.between(clock.instant(), nextWindow));
        windowStart = nextWindow;
        sentInWindow = 0;
        startNewWindowIfDue(clock.instant());
    }

    private void startNewWindowIfDue(Instant now) {
        Instant second = now.truncatedTo(ChronoUnit.SECONDS);
        if (second.isAfter(windowStart)) {
            windowStart = second;
            sentInWindow = 0;
        }
    }
}
