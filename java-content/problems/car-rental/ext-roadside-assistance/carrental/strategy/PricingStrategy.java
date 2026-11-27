package carrental.strategy;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;

/** Prices renting one car of a class for a period. Leave this file as it is. */
public interface PricingStrategy {
    long priceCents(CarClass carClass, RentalPeriod period);
}
