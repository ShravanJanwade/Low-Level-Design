package parkinglot.model;

import java.util.Collections;
import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;

/** How many spots of each size were free at one moment, numbered so a newer count beats an older one. */
public record FreeSpots(long version, Map<SpotSize, Integer> bySize) {
    public FreeSpots {
        Map<SpotSize, Integer> copy = new EnumMap<>(SpotSize.class);
        copy.putAll(Objects.requireNonNull(bySize, "bySize"));
        bySize = Collections.unmodifiableMap(copy);
    }

    /** Free spots of one size, or zero if the count has none. */
    public int free(SpotSize size) {
        return bySize.getOrDefault(size, 0);
    }
}
