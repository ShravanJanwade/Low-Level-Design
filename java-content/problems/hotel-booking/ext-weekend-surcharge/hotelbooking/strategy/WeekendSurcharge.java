package hotelbooking.strategy;

import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.EnumSet;
import java.util.Objects;
import java.util.Set;

/** Adds a percentage to every Friday and Saturday night, on top of whatever pricing policy it wraps. */
public final class WeekendSurcharge implements PricingPolicy {
    private static final Set<DayOfWeek> WEEKEND_NIGHTS = EnumSet.of(DayOfWeek.FRIDAY, DayOfWeek.SATURDAY);
    private static final long WHOLE = 100;

    private final PricingPolicy base;
    private final long surchargePercent;

    public WeekendSurcharge(PricingPolicy base, long surchargePercent) {
        this.base = Objects.requireNonNull(base, "base");
        if (surchargePercent < 0) {
            throw new IllegalArgumentException("A surcharge cannot be negative, got " + surchargePercent);
        }
        this.surchargePercent = surchargePercent;
    }

    @Override
    public long priceCents(RoomType type, Stay stay) {
        long total = 0;
        for (LocalDate night : stay.nights()) {
            long price = base.priceCents(type, new Stay(night, night.plusDays(1)));
            boolean weekend = WEEKEND_NIGHTS.contains(night.getDayOfWeek());
            total += weekend ? price * (WHOLE + surchargePercent) / WHOLE : price;
        }
        return total;
    }
}
