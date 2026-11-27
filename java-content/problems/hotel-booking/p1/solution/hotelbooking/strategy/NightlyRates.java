package hotelbooking.strategy;

import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** Charges every night of a stay at one fixed rate for each room type. */
public final class NightlyRates implements PricingPolicy {
    private final Map<RoomType, Long> centsPerNight = new EnumMap<>(RoomType.class);

    public NightlyRates(Map<RoomType, Long> centsPerNight) {
        Objects.requireNonNull(centsPerNight, "centsPerNight");
        for (RoomType type : RoomType.values()) {
            Long rate = centsPerNight.get(type);
            if (rate == null || rate < 0) {
                throw new IllegalArgumentException("Every room type needs a rate of zero or more; " + type + " has " + rate);
            }
            this.centsPerNight.put(type, rate);
        }
    }

    @Override
    public long priceCents(RoomType type, Stay stay) {
        return centsPerNight.get(Objects.requireNonNull(type, "type")) * stay.nightCount();
    }
}
