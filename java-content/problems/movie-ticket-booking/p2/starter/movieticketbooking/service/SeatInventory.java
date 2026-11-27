package movieticketbooking.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import movieticketbooking.exception.SeatUnavailableException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;

/** One show's seats, and the booking that has each taken seat. */
final class SeatInventory {
    private final Show show;
    private final Map<String, Seat> seatById = new LinkedHashMap<>();
    private final Map<String, Booking> holderBySeat = new HashMap<>();

    SeatInventory(Show show) {
        this.show = show;
        for (Seat seat : show.screen().seats()) {
            seatById.put(seat.id(), seat);
        }
    }

    Show show() {
        return show;
    }

    /** The screen's seats with these ids, in the order asked. */
    List<Seat> seats(List<String> seatIds) {
        List<String> ids = List.copyOf(Objects.requireNonNull(seatIds, "seatIds"));
        if (ids.isEmpty()) {
            throw new IllegalArgumentException("Choose at least one seat");
        }
        if (Set.copyOf(ids).size() != ids.size()) {
            throw new IllegalArgumentException("A seat is listed twice: " + ids);
        }
        List<Seat> seats = new ArrayList<>();
        for (String id : ids) {
            Seat seat = seatById.get(id);
            if (seat == null) {
                throw new IllegalArgumentException("No seat " + id + " in " + show.screen().name());
            }
            seats.add(seat);
        }
        return seats;
    }

    /** The ids of the free seats, in the screen's order. */
    List<String> freeSeatIds() {
        return seatById.keySet().stream().filter(id -> !holderBySeat.containsKey(id)).toList();
    }

    /** Throws SeatUnavailableException, naming every taken seat, unless all of them are free. */
    void requireFree(List<Seat> seats) {
        List<String> taken = seats.stream().map(Seat::id).filter(holderBySeat::containsKey).toList();
        if (!taken.isEmpty()) {
            throw new SeatUnavailableException(taken);
        }
    }

    /** Gives the booking its seats. */
    void add(Booking booking) {
        for (String seatId : booking.seatIds()) {
            holderBySeat.put(seatId, booking);
        }
    }
}
