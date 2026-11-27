package dailygrind.alerts;

/** Push notifications in the Daily Grind app. Here it only formats the message. */
public final class PushNotifier implements Notifier {
    @Override
    public String send(String customer, String text) {
        return "Push to " + customer + ": " + text;
    }
}
