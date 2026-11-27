package dailygrind.alerts;

/** Emails to the customer's address. Here it only formats the message. */
public final class EmailNotifier implements Notifier {
    @Override
    public String send(String customer, String text) {
        return "Email to " + customer + ": " + text;
    }
}
