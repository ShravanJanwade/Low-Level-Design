package movieticketbooking.strategy;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import movieticketbooking.model.Seat;
import movieticketbooking.model.SeatType;
import movieticketbooking.model.Show;

/** Charges a fixed price for each type of seat, whatever the show. */
public final class SeatTypePricing implements PricingPolicy {
    private final Map<SeatType, Long> centsPerSeat;

    public SeatTypePricing(Map<SeatType, Long> centsPerSeat) {
        Objects.requireNonNull(centsPerSeat, "centsPerSeat");
        Map<SeatType, Long> copy = new EnumMap<>(SeatType.class);
        for (SeatType type : SeatType.values()) {
            Long cents = centsPerSeat.get(type);
            if (cents == null || cents < 0) {
                throw new IllegalArgumentException("Give " + type + " seats a price of zero or more");
            }
            copy.put(type, cents);
        }
        this.centsPerSeat = copy;
    }

    @Override
    public long priceCents(Show show, List<Seat> seats) {
        return seats.stream().mapToLong(seat -> centsPerSeat.get(seat.type())).sum();
    }
}
