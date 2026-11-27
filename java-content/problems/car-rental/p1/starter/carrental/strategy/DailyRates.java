package carrental.strategy;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import java.util.Map;

/** Charges every day of a rental at one fixed rate for each car class. */
public final class DailyRates implements PricingStrategy {

    public DailyRates(Map<CarClass, Long> centsPerDay) {
        throw new UnsupportedOperationException("Part 1: keep a rate of zero or more for every car class");
    }

    @Override
    public long priceCents(CarClass carClass, RentalPeriod period) {
        throw new UnsupportedOperationException("Part 1: the class's rate times the number of days");
    }
}
