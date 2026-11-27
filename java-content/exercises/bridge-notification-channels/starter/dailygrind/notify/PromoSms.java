package dailygrind.notify;

/** Offers a discount on one drink, by text message. */
public final class PromoSms implements Notification {
    private static final int MAX_LENGTH = 60;

    private final String drink;
    private final int percentOff;

    public PromoSms(String drink, int percentOff) {
        this.drink = drink;
        this.percentOff = percentOff;
    }

    @Override
    public String send(String recipient) {
        String body = "Show this message at the till for " + percentOff + "% off any " + drink + " before 5 pm.";
        if (body.length() > MAX_LENGTH) {
            body = body.substring(0, MAX_LENGTH - 3) + "...";
        }
        return "SMS to " + recipient + ": " + body;
    }
}
