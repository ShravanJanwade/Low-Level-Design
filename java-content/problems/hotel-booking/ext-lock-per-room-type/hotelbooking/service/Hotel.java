package hotelbooking.service;

import hotelbooking.exception.BookingNotFoundException;
import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
import hotelbooking.model.BookingStatus;
import hotelbooking.model.Cancellation;
import hotelbooking.model.RoomOffer;
import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import hotelbooking.strategy.CancellationPolicy;
import hotelbooking.strategy.PricingPolicy;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Sells rooms by type for stays of whole nights, up to an overbooking limit, for many desks at once.
 * Each room type has its own lock, so desks selling different types never wait for each other.
 */
public final class Hotel {
    private final Map<RoomType, Object> locks = new EnumMap<>(RoomType.class);
    private final Map<RoomType, Integer> sellable = new EnumMap<>(RoomType.class);
    private final PricingPolicy pricing;
    private final CancellationPolicy cancellation;
    private final Clock clock;
    // Each type's nightly counts are guarded by that type's lock in locks.
    private final Map<RoomType, Map<LocalDate, Integer>> bookedPerNight = new EnumMap<>(RoomType.class);
    // Any desk may read a booking; it is replaced only under the lock of its room type.
    private final Map<String, Booking> bookings = new ConcurrentHashMap<>();
    private final AtomicLong nextBookingNumber = new AtomicLong(1);

    public Hotel(Map<RoomType, Integer> rooms, int overbookingLimit, PricingPolicy pricing,
            CancellationPolicy cancellation, Clock clock) {
        Objects.requireNonNull(rooms, "rooms");
        if (overbookingLimit < 0) {
            throw new IllegalArgumentException("An overbooking limit cannot be negative, got " + overbookingLimit);
        }
        for (RoomType type : RoomType.values()) {
            int count = rooms.getOrDefault(type, 0);
            if (count < 0) {
                throw new IllegalArgumentException("A room count cannot be negative: " + type + " has " + count);
            }
            sellable.put(type, count == 0 ? 0 : count + overbookingLimit);
            bookedPerNight.put(type, new HashMap<>());
            locks.put(type, new Object());
        }
        this.pricing = Objects.requireNonNull(pricing, "pricing");
        this.cancellation = Objects.requireNonNull(cancellation, "cancellation");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Every room type with a room left on each night of the stay; each type is read under its own lock. */
    public List<RoomOffer> search(Stay stay) {
        requireNotPast(stay);
        List<RoomOffer> offers = new ArrayList<>();
        for (RoomType type : RoomType.values()) {
            synchronized (locks.get(type)) {
                int left = roomsLeft(type, stay);
                if (left > 0) {
                    offers.add(new RoomOffer(type, left, pricing.priceCents(type, stay)));
                }
            }
        }
        return offers;
    }

    /** Books one room of the type for every night of the stay, holding only that type's lock. */
    public Booking book(String guest, RoomType type, Stay stay) {
        requireGuest(guest);
        Objects.requireNonNull(type, "type");
        requireNotPast(stay);
        synchronized (locks.get(type)) {
            if (roomsLeft(type, stay) < 1) {
                throw new NoAvailabilityException(type, stay);
            }
            long price = pricing.priceCents(type, stay);
            Booking booking = new Booking("B" + nextBookingNumber.getAndIncrement(), guest, type, stay, price);
            bookings.put(booking.id(), booking);
            changeNights(booking, 1);
            return booking;
        }
    }

    /** Cancels a confirmed booking before its stay is over, under the lock of the booking's room type. */
    public Cancellation cancel(String bookingId) {
        Booking found = findBooking(bookingId).orElseThrow(() -> new BookingNotFoundException(bookingId));
        synchronized (locks.get(found.type())) {
            Booking booking = bookings.get(bookingId);
            if (booking.status() == BookingStatus.CANCELLED) {
                throw new IllegalStateException("Booking " + bookingId + " is already cancelled");
            }
            LocalDate today = LocalDate.now(clock);
            if (!today.isBefore(booking.stay().checkOut())) {
                throw new IllegalStateException("The stay of booking " + bookingId + " is already over");
            }
            long refund = cancellation.refundCents(booking, today);
            if (refund < 0 || refund > booking.priceCents()) {
                throw new IllegalStateException("A refund of " + refund + " does not fit a price of " + booking.priceCents());
            }
            bookings.put(bookingId, booking.cancelled());
            changeNights(booking, -1);
            return new Cancellation(bookingId, refund);
        }
    }

    public Optional<Booking> findBooking(String bookingId) {
        return Optional.ofNullable(bookings.get(Objects.requireNonNull(bookingId, "bookingId")));
    }

    /** Adds or removes one booked room of the booking's type on each night. Caller holds that type's lock. */
    private void changeNights(Booking booking, int change) {
        Map<LocalDate, Integer> booked = bookedPerNight.get(booking.type());
        for (LocalDate night : booking.stay().nights()) {
            booked.merge(night, change, Integer::sum);
        }
    }

    /** The fewest rooms of the type still for sale on any one night of the stay. Caller holds that type's lock. */
    private int roomsLeft(RoomType type, Stay stay) {
        Map<LocalDate, Integer> booked = bookedPerNight.get(type);
        int left = sellable.get(type);
        for (LocalDate night : stay.nights()) {
            left = Math.min(left, sellable.get(type) - booked.getOrDefault(night, 0));
        }
        return left;
    }

    private void requireNotPast(Stay stay) {
        Objects.requireNonNull(stay, "stay");
        LocalDate today = LocalDate.now(clock);
        if (stay.checkIn().isBefore(today)) {
            throw new IllegalArgumentException("A stay cannot start in the past: " + stay.checkIn() + " is before " + today);
        }
    }

    private static void requireGuest(String guest) {
        Objects.requireNonNull(guest, "guest");
        if (guest.isBlank()) {
            throw new IllegalArgumentException("A booking needs the guest's name");
        }
    }
}
