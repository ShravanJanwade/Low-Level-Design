package featureflags;

import java.util.Objects;
import java.util.Set;

/** One feature flag: its name, and the rollout that decides who it is on for. */
public final class Flag {
    private final String name;
    private final Rollout rollout;

    private Flag(String name, Rollout rollout) {
        this.name = requireName(name);
        this.rollout = Objects.requireNonNull(rollout, "rollout");
    }

    /** A flag that is on for every user. */
    public static Flag on(String name) {
        return new Flag(name, userId -> true);
    }

    /** A flag that is off for every user. */
    public static Flag off(String name) {
        return new Flag(name, userId -> false);
    }

    /** A flag that is on only for the listed users. */
    public static Flag forUsers(String name, Set<String> userIds) {
        return new Flag(name, new UserListRollout(userIds));
    }

    /** A flag that is on for a percentage of users, chosen by a stable hash of each user ID. */
    public static Flag forPercentage(String name, int percent) {
        return new Flag(name, new PercentageRollout(percent));
    }

    public String name() {
        return name;
    }

    /** Whether this flag is on for the user. */
    public boolean isOnFor(String userId) {
        return rollout.includes(userId);
    }

    private static String requireName(String name) {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A flag needs a name");
        }
        return name;
    }
}
