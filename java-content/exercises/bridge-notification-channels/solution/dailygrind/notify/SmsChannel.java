package dailygrind.notify;

/** Text message: the body only, cut to 60 characters. */
public final class SmsChannel implements Channel {
    private static final int MAX_LENGTH = 60;
    private static final String CUT_MARK = "...";

    @Override
    public String deliver(String recipient, String subject, String body) {
        return "SMS to " + recipient + ": " + fit(body);
    }

    private static String fit(String body) {
        if (body.length() <= MAX_LENGTH) {
            return body;
        }
        return body.substring(0, MAX_LENGTH - CUT_MARK.length()) + CUT_MARK;
    }
}
