package featureflags;

import java.util.Objects;
import java.util.Set;

/** One feature flag: its name, and whether it is on for a given user. */
public final class Flag {
    private final String name;
    private final boolean enabled;

    private Flag(String name, boolean enabled) {
        this.name = requireName(name);
        this.enabled = enabled;
    }

    /** A flag that is on for every user. */
    public static Flag on(String name) {
        return new Flag(name, true);
    }

    /** A flag that is off for every user. */
    public static Flag off(String name) {
        return new Flag(name, false);
    }

    /** Part 2: a flag that is on only for the listed users. */
    public static Flag forUsers(String name, Set<String> userIds) {
        throw new UnsupportedOperationException("Part 2: make a flag that is on only for the listed users");
    }

    /** Part 2: a flag that is on for a percentage of users, chosen by a stable hash of each user ID. */
    public static Flag forPercentage(String name, int percent) {
        throw new UnsupportedOperationException("Part 2: make a flag that is on for percent% of users");
    }

    public String name() {
        return name;
    }

    /** Whether this flag is on for the user. */
    public boolean isOnFor(String userId) {
        return enabled;
    }

    private static String requireName(String name) {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A flag needs a name");
        }
        return name;
    }
}
