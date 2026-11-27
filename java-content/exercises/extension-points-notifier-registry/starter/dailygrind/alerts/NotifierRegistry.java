package dailygrind.alerts;

import java.util.Set;

/** Notifiers by channel name, filled in at startup. Build it around a map. */
public final class NotifierRegistry {
    /** Adds a channel. Rejects a blank name, or a name that is already registered. */
    public void register(String channel, Notifier notifier) {
        throw new UnsupportedOperationException("Store the notifier under its channel name");
    }

    /** The notifier for a channel, or IllegalArgumentException naming the known channels. */
    public Notifier notifierFor(String channel) {
        throw new UnsupportedOperationException("Look the channel up, and reject one you do not know");
    }

    /** The registered channel names, in alphabetical order. */
    public Set<String> channels() {
        throw new UnsupportedOperationException("Return the channel names in alphabetical order");
    }
}
