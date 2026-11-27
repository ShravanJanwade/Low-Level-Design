package carrental.strategy;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** Charges every day of a rental at one fixed rate for each car class. */
public final class DailyRates implements PricingStrategy {
    private final Map<CarClass, Long> centsPerDay = new EnumMap<>(CarClass.class);

    public DailyRates(Map<CarClass, Long> centsPerDay) {
        Objects.requireNonNull(centsPerDay, "centsPerDay");
        for (CarClass carClass : CarClass.values()) {
            Long rate = centsPerDay.get(carClass);
            if (rate == null || rate < 0) {
                throw new IllegalArgumentException("Every car class needs a rate of zero or more; " + carClass + " has " + rate);
            }
            this.centsPerDay.put(carClass, rate);
        }
    }

    @Override
    public long priceCents(CarClass carClass, RentalPeriod period) {
        return centsPerDay.get(Objects.requireNonNull(carClass, "carClass")) * period.days();
    }
}
