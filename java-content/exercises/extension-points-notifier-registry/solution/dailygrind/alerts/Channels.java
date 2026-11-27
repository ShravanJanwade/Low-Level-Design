package dailygrind.alerts;

/** The composition root for alerts: the channels Daily Grind offers. */
public final class Channels {
    private Channels() {}

    /** A registry that holds every standard channel. */
    public static NotifierRegistry standard() {
        NotifierRegistry registry = new NotifierRegistry();
        registry.register("sms", new SmsNotifier());
        registry.register("email", new EmailNotifier());
        registry.register("push", new PushNotifier());
        return registry;
    }
}
