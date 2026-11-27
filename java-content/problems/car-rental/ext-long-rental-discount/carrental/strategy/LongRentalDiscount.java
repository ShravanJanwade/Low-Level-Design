package carrental.strategy;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import java.util.Objects;

/** Takes a percentage off long rentals, on top of whatever pricing strategy it wraps. */
public final class LongRentalDiscount implements PricingStrategy {
    private static final long WHOLE = 100;

    private final PricingStrategy base;
    private final int minimumDays;
    private final long percentOff;

    public LongRentalDiscount(PricingStrategy base, int minimumDays, long percentOff) {
        this.base = Objects.requireNonNull(base, "base");
        if (minimumDays < 1 || percentOff < 0 || percentOff > WHOLE) {
            throw new IllegalArgumentException("Need at least one day and 0 to 100 percent off, got "
                    + minimumDays + " days and " + percentOff + "%");
        }
        this.minimumDays = minimumDays;
        this.percentOff = percentOff;
    }

    @Override
    public long priceCents(CarClass carClass, RentalPeriod period) {
        long price = base.priceCents(carClass, period);
        return period.days() >= minimumDays ? price * (WHOLE - percentOff) / WHOLE : price;
    }
}
