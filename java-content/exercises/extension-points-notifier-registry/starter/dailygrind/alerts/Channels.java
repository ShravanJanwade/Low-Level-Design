package dailygrind.alerts;

/** The composition root for alerts: the channels Daily Grind offers. */
public final class Channels {
    private Channels() {}

    /** A registry that holds every standard channel. */
    public static NotifierRegistry standard() {
        NotifierRegistry registry = new NotifierRegistry();
        // Register the sms, email and push notifiers here.
        return registry;
    }
}
