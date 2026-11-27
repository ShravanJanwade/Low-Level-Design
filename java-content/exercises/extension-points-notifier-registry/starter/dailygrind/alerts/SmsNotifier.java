package dailygrind.alerts;

/** Text messages to the customer's phone. Here it only formats the message. */
public final class SmsNotifier implements Notifier {
    @Override
    public String send(String customer, String text) {
        return "SMS to " + customer + ": " + text;
    }
}
