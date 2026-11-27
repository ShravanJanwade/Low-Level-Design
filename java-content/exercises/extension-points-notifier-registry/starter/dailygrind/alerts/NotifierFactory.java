package dailygrind.alerts;

/** Picks a notifier for a channel name. Every channel is one more case in this switch. */
public final class NotifierFactory {
    private NotifierFactory() {}

    public static Notifier create(String channel) {
        return switch (channel) {
            case "sms" -> new SmsNotifier();
            case "email" -> new EmailNotifier();
            case "push" -> new PushNotifier();
            default -> throw new IllegalArgumentException("Unknown channel: " + channel);
        };
    }
}
