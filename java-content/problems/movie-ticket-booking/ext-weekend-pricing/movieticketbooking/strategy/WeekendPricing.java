package movieticketbooking.strategy;

import java.time.DayOfWeek;
import java.util.List;
import java.util.Objects;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;

/** Adds a percentage to another pricing rule for shows that start on a Saturday or a Sunday. */
public final class WeekendPricing implements PricingPolicy {
    private static final int WHOLE = 100;

    private final PricingPolicy weekdayPricing;
    private final int surchargePercent;

    public WeekendPricing(PricingPolicy weekdayPricing, int surchargePercent) {
        this.weekdayPricing = Objects.requireNonNull(weekdayPricing, "weekdayPricing");
        if (surchargePercent < 0) {
            throw new IllegalArgumentException("A surcharge cannot be negative, got " + surchargePercent);
        }
        this.surchargePercent = surchargePercent;
    }

    @Override
    public long priceCents(Show show, List<Seat> seats) {
        long weekdayCents = weekdayPricing.priceCents(show, seats);
        DayOfWeek day = show.startTime().getDayOfWeek();
        boolean weekend = day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY;
        return weekend ? weekdayCents * (WHOLE + surchargePercent) / WHOLE : weekdayCents;
    }
}
