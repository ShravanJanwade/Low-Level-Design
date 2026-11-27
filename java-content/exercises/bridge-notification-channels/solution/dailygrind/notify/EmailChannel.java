package dailygrind.notify;

/** Email: the subject and the body, both in full. */
public final class EmailChannel implements Channel {
    @Override
    public String deliver(String recipient, String subject, String body) {
        return "EMAIL to " + recipient + " | " + subject + " | " + body;
    }
}
