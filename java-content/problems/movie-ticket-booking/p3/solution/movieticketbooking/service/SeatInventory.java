package movieticketbooking.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import movieticketbooking.exception.SeatUnavailableException;
import movieticketbooking.model.Booking;
import movieticketbooking.model.BookingStatus;
import movieticketbooking.model.Seat;
import movieticketbooking.model.Show;

/**
 * One show's seats and bookings: each booking as it stands, and which booking has each seat.
 * Callers hold this object's lock for every method except show() and seats().
 */
final class SeatInventory {
    private final Show show;
    private final Map<String, Seat> seatById = new LinkedHashMap<>(); // filled once, then only read
    private final Map<String, Booking> bookingsById = new HashMap<>(); // guarded by this
    private final Map<String, String> holderBySeat = new HashMap<>(); // guarded by this

    SeatInventory(Show show) {
        this.show = show;
        for (Seat seat : show.screen().seats()) {
            seatById.put(seat.id(), seat);
        }
    }

    Show show() {
        return show;
    }

    /** The screen's seats with these ids, in the order asked. The layout never changes. */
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

    /** The ids of the seats no booking keeps at this moment, in the screen's order. */
    List<String> freeSeatIds(Instant now) {
        return seatById.keySet().stream().filter(id -> isFree(id, now)).toList();
    }

    /** Throws SeatUnavailableException, naming every taken seat, unless all of them are free now. */
    void requireFree(List<Seat> seats, Instant now) {
        List<String> taken = seats.stream().map(Seat::id).filter(id -> !isFree(id, now)).toList();
        if (!taken.isEmpty()) {
            throw new SeatUnavailableException(taken);
        }
    }

    /** Records a new booking and gives it its seats. */
    void add(Booking booking) {
        bookingsById.put(booking.id(), booking);
        for (String seatId : booking.seatIds()) {
            holderBySeat.put(seatId, booking.id());
        }
    }

    /** The booking as it stands at this moment: a hold whose time is up is marked EXPIRED first. */
    Booking current(String bookingId, Instant now) {
        Booking booking = bookingsById.get(bookingId);
        if (booking.status() == BookingStatus.HELD && !booking.holdsSeatsAt(now)) {
            return replace(booking.moveTo(BookingStatus.EXPIRED));
        }
        return booking;
    }

    /** Stores the booking's new version; one that has ended lets go of the seats it still has. */
    Booking replace(Booking updated) {
        bookingsById.put(updated.id(), updated);
        if (updated.status() == BookingStatus.EXPIRED || updated.status() == BookingStatus.CANCELLED) {
            for (String seatId : updated.seatIds()) {
                holderBySeat.remove(seatId, updated.id());
            }
        }
        return updated;
    }

    private boolean isFree(String seatId, Instant now) {
        String holder = holderBySeat.get(seatId);
        return holder == null || !bookingsById.get(holder).holdsSeatsAt(now);
    }
}
