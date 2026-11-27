package dailygrind.notify;

/** Push notification: the subject only, since a phone's banner has room for one line. */
public final class PushChannel implements Channel {
    @Override
    public String deliver(String recipient, String subject, String body) {
        return "PUSH to " + recipient + ": " + subject;
    }
}
