package hotelbooking.strategy;

import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;

/** Prices a whole stay in one room type. Leave this file as it is. */
public interface PricingPolicy {
    long priceCents(RoomType type, Stay stay);
}
