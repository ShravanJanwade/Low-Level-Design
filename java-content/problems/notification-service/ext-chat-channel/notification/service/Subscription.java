package notification.service;

import java.util.Collections;
import java.util.EnumSet;
import java.util.Objects;
import java.util.Set;
import notification.model.ChannelType;
import notification.model.User;

/** One user's interest in one topic, and the channels they want it on, kept in email, SMS, push order. */
record Subscription(User user, Set<ChannelType> channels) {
    Subscription {
        Objects.requireNonNull(user, "user");
        if (channels.isEmpty()) {
            throw new IllegalArgumentException("Choose at least one channel");
        }
        channels = Collections.unmodifiableSet(EnumSet.copyOf(channels));
    }
}
