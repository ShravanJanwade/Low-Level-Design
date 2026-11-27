package notification.provider;

import java.util.ArrayList;
import java.util.List;
import notification.exception.DeliveryException;

/** A stand-in for a third-party text message gateway. It refuses texts over 160 characters. Leave this file as it is. */
public final class SmsProvider {
    public static final int MAX_LENGTH = 160;

    private final List<String> sent = new ArrayList<>();
    private int failuresLeft;

    public void sendText(String phoneNumber, String text) {
        if (text.length() > MAX_LENGTH) {
            throw new IllegalArgumentException("A text message holds at most " + MAX_LENGTH + " characters");
        }
        if (failuresLeft > 0) {
            failuresLeft--;
            throw new DeliveryException("text gateway unavailable");
        }
        sent.add(phoneNumber + " | " + text);
    }

    /** Makes the next calls fail with DeliveryException, as if the gateway were down. */
    public void failNext(int calls) {
        failuresLeft = calls;
    }

    /** Every text sent so far, as "phone | text", oldest first. */
    public List<String> sent() {
        return List.copyOf(sent);
    }
}
