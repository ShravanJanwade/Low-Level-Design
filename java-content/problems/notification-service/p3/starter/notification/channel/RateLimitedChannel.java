package notification.channel;

import java.time.Clock;
import notification.model.ChannelType;
import notification.model.Message;
import notification.model.User;

/** Wraps another channel and lets at most a fixed number of sends through in each second of clock time. */
public final class RateLimitedChannel implements Channel {

    public RateLimitedChannel(Channel inner, int perSecond, Clock clock, Sleeper sleeper) {
        throw new UnsupportedOperationException("Part 3: keep the wrapped channel, the limit, the clock and the sleeper");
    }

    @Override
    public ChannelType type() {
        throw new UnsupportedOperationException("Part 3: the wrapped channel's type");
    }

    @Override
    public void send(User user, Message message) {
        throw new UnsupportedOperationException("Part 3: wait for the next second if this one is full, then send");
    }
}
