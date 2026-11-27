package hotelbooking.service;

import hotelbooking.model.Booking;
import hotelbooking.model.RoomOffer;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.PricingPolicy;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Sells rooms by type for stays of whole nights, and never sells more rooms than a night has. */
public final class Hotel {

    public Hotel(Map<RoomType, Integer> rooms, PricingPolicy pricing, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 1: remember how many rooms of each type there are, the pricing policy and the clock");
    }

    /** Every room type with a room free on each night of the stay, in RoomType order, with its price. */
    public List<RoomOffer> search(Stay stay) {
        throw new UnsupportedOperationException("Part 1: list the room types free on every night of the stay");
    }

    /** Books one room of the type for every night of the stay. */
    public Booking book(String guest, RoomType type, Stay stay) {
        throw new UnsupportedOperationException("Part 1: check every night, price the stay, then record the booking");
    }

    public Optional<Booking> findBooking(String bookingId) {
        throw new UnsupportedOperationException("Part 1: look the booking up by its id");
    }
}
