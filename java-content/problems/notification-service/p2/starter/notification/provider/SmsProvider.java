package notification.provider;

import java.util.ArrayList;
import java.util.List;

/** A stand-in for a third-party text message gateway. It refuses texts over 160 characters. Leave this file as it is. */
public final class SmsProvider {
    public static final int MAX_LENGTH = 160;

    private final List<String> sent = new ArrayList<>();

    public void sendText(String phoneNumber, String text) {
        if (text.length() > MAX_LENGTH) {
            throw new IllegalArgumentException("A text message holds at most " + MAX_LENGTH + " characters");
        }
        sent.add(phoneNumber + " | " + text);
    }

    /** Every text sent so far, as "phone | text", oldest first. */
    public List<String> sent() {
        return List.copyOf(sent);
    }
}
