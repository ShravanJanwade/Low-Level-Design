package featureflags;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;

/** The service callers use: register flags, then ask whether a flag is on for a user. */
public final class FeatureFlags {
    private final Map<String, Flag> flags = new TreeMap<>();

    /** Adds a flag; each name can be registered once. */
    public void register(Flag flag) {
        Objects.requireNonNull(flag, "flag");
        if (flags.putIfAbsent(flag.name(), flag) != null) {
            throw new IllegalArgumentException("Flag already registered: " + flag.name());
        }
    }

    /** Whether the named flag is on for this user. */
    public boolean isEnabled(String flagName, String userId) {
        Objects.requireNonNull(flagName, "flagName");
        Objects.requireNonNull(userId, "userId");
        if (userId.isBlank()) {
            throw new IllegalArgumentException("A user ID is required");
        }
        Flag flag = flags.get(flagName);
        if (flag == null) {
            throw new UnknownFlagException(flagName);
        }
        return flag.isOnFor(userId);
    }

    /** The registered flag names, in alphabetical order. */
    public Set<String> names() {
        return Collections.unmodifiableSet(flags.keySet());
    }
}
