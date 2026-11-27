package dailygrind.desk;

import java.util.Objects;

/** The loyalty kiosk: customers tap in for a stamp and see whether a free drink is due. */
public final class LoyaltyKiosk {
    private final StampBook stamps;

    public LoyaltyKiosk(StampBook stamps) {
        this.stamps = Objects.requireNonNull(stamps, "stamps");
    }

    public String tapIn(String customer) {
        stamps.addStamp(customer);
        return stamps.freeDrinkDue(customer) ? "A free drink is waiting" : "Stamp added";
    }
}
