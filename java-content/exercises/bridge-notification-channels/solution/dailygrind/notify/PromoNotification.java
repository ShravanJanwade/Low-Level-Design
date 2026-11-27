package dailygrind.notify;

import java.util.Objects;

/** Offers a discount on one drink, on any channel. */
public final class PromoNotification extends Notification {
    private final String drink;
    private final int percentOff;

    public PromoNotification(Channel channel, String drink, int percentOff) {
        super(channel);
        this.drink = Objects.requireNonNull(drink, "drink");
        this.percentOff = percentOff;
    }

    @Override
    protected String subject() {
        return percentOff + "% off " + drink + " today";
    }

    @Override
    protected String body() {
        return "Show this message at the till for " + percentOff + "% off any " + drink + " before 5 pm.";
    }
}
