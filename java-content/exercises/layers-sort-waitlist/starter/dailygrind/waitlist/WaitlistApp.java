package dailygrind.waitlist;

/** Builds a ready-to-use waitlist. Main and the tests both start here. */
public final class WaitlistApp {
    private WaitlistApp() {}

    public static WaitlistService start() {
        return new WaitlistService(new InMemoryWaitlistRepository(), new FirstFitCallOrder());
    }
}
