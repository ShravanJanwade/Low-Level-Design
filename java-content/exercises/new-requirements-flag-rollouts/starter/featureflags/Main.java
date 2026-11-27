package featureflags;

/** Runs the flag service with Part 1's flags: each one is on or off for everyone. */
public final class Main {
    public static void main(String[] args) {
        FeatureFlags flags = new FeatureFlags();
        flags.register(Flag.on("dark-mode"));
        flags.register(Flag.off("new-checkout"));

        for (String user : new String[] {"ana", "chen"}) {
            System.out.println(user
                    + ": dark-mode " + flags.isEnabled("dark-mode", user)
                    + ", new-checkout " + flags.isEnabled("new-checkout", user));
        }
    }
}
