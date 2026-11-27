package dailygrind.alerts;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;

/** Notifiers by channel name, filled in at startup. It never names a concrete notifier. */
public final class NotifierRegistry {
    private final Map<String, Notifier> notifiers = new TreeMap<>();

    /** Adds a channel. Rejects a blank name, or a name that is already registered. */
    public void register(String channel, Notifier notifier) {
        Objects.requireNonNull(notifier, "notifier");
        if (channel == null || channel.isBlank()) {
            throw new IllegalArgumentException("A channel needs a name");
        }
        if (notifiers.putIfAbsent(channel, notifier) != null) {
            throw new IllegalArgumentException("Channel " + channel + " is already registered");
        }
    }

    /** The notifier for a channel, or IllegalArgumentException naming the known channels. */
    public Notifier notifierFor(String channel) {
        Notifier notifier = notifiers.get(Objects.requireNonNull(channel, "channel"));
        if (notifier == null) {
            throw new IllegalArgumentException(
                    "Unknown channel: " + channel + ". Known channels: " + channels());
        }
        return notifier;
    }

    /** The registered channel names, in alphabetical order. */
    public Set<String> channels() {
        return Collections.unmodifiableSet(notifiers.keySet());
    }
}
