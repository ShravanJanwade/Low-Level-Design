package featureflags;

import java.util.Set;

/** Runs the flag service with Part 2's flags: on for everyone, for listed users, or for half of all users. */
public final class Main {
    public static void main(String[] args) {
        FeatureFlags flags = new FeatureFlags();
        flags.register(Flag.on("dark-mode"));
        flags.register(Flag.forUsers("beta-search", Set.of("ana", "fay")));
        flags.register(Flag.forPercentage("new-checkout", 50));

        for (String user : new String[] {"ana", "chen", "eli", "fay"}) {
            System.out.println(user
                    + ": dark-mode " + flags.isEnabled("dark-mode", user)
                    + ", beta-search " + flags.isEnabled("beta-search", user)
                    + ", new-checkout " + flags.isEnabled("new-checkout", user));
        }
    }
}
