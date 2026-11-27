package dailygrind.notify;

/** Offers a discount on one drink, by email. */
public final class PromoEmail implements Notification {
    private final String drink;
    private final int percentOff;

    public PromoEmail(String drink, int percentOff) {
        this.drink = drink;
        this.percentOff = percentOff;
    }

    @Override
    public String send(String recipient) {
        String subject = percentOff + "% off " + drink + " today";
        String body = "Show this message at the till for " + percentOff + "% off any " + drink + " before 5 pm.";
        return "EMAIL to " + recipient + " | " + subject + " | " + body;
    }
}
