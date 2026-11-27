package hotelbooking.strategy;

import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import java.util.Map;

/** Charges every night of a stay at one fixed rate for each room type. */
public final class NightlyRates implements PricingPolicy {

    public NightlyRates(Map<RoomType, Long> centsPerNight) {
        throw new UnsupportedOperationException("Part 1: keep a rate of zero or more for every room type");
    }

    @Override
    public long priceCents(RoomType type, Stay stay) {
        throw new UnsupportedOperationException("Part 1: the room type's rate times the number of nights");
    }
}
