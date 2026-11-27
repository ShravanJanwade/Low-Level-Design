package hotelbooking.service;

import hotelbooking.exception.NoAvailabilityException;
import hotelbooking.model.Booking;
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

/** Sells rooms by type for stays of whole nights, and never sells more rooms than a night has. */
public final class Hotel {
    private final Map<RoomType, Integer> rooms = new EnumMap<>(RoomType.class);
    private final Map<RoomType, Map<LocalDate, Integer>> bookedPerNight = new EnumMap<>(RoomType.class);
    private final Map<String, Booking> bookings = new HashMap<>();
    private final PricingPolicy pricing;
    private final Clock clock;
    private long nextBookingNumber = 1;

    public Hotel(Map<RoomType, Integer> rooms, PricingPolicy pricing, Clock clock) {
        Objects.requireNonNull(rooms, "rooms");
        for (RoomType type : RoomType.values()) {
            int count = rooms.getOrDefault(type, 0);
            if (count < 0) {
                throw new IllegalArgumentException("A room count cannot be negative: " + type + " has " + count);
            }
            this.rooms.put(type, count);
            this.bookedPerNight.put(type, new HashMap<>());
        }
        this.pricing = Objects.requireNonNull(pricing, "pricing");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Part 2: a hotel that refunds cancellations by its policy. It replaces the constructor above. */
    public Hotel(Map<RoomType, Integer> rooms, PricingPolicy pricing, CancellationPolicy cancellation, Clock clock) {
        throw new UnsupportedOperationException("Part 2: keep the cancellation policy as well");
    }

    /** Part 2: cancels a confirmed booking before its stay is over, frees its nights and refunds by the policy. */
    public Cancellation cancel(String bookingId) {
        throw new UnsupportedOperationException("Part 2: check the booking, ask the policy for the refund, then free the nights");
    }

    /** Every room type with a room free on each night of the stay, in RoomType order, with its price. */
    public List<RoomOffer> search(Stay stay) {
        requireNotPast(stay);
        List<RoomOffer> offers = new ArrayList<>();
        for (RoomType type : RoomType.values()) {
            int left = roomsLeft(type, stay);
            if (left > 0) {
                offers.add(new RoomOffer(type, left, pricing.priceCents(type, stay)));
            }
        }
        return offers;
    }

    /** Books one room of the type for every night of the stay. */
    public Booking book(String guest, RoomType type, Stay stay) {
        requireGuest(guest);
        Objects.requireNonNull(type, "type");
        requireNotPast(stay);
        if (roomsLeft(type, stay) < 1) {
            throw new NoAvailabilityException(type, stay);
        }
        long price = pricing.priceCents(type, stay);
        Booking booking = new Booking("B" + nextBookingNumber++, guest, type, stay, price);
        bookings.put(booking.id(), booking);
        Map<LocalDate, Integer> booked = bookedPerNight.get(type);
        for (LocalDate night : stay.nights()) {
            booked.merge(night, 1, Integer::sum);
        }
        return booking;
    }

    public Optional<Booking> findBooking(String bookingId) {
        return Optional.ofNullable(bookings.get(Objects.requireNonNull(bookingId, "bookingId")));
    }

    /** The fewest rooms of the type free on any one night of the stay. */
    private int roomsLeft(RoomType type, Stay stay) {
        Map<LocalDate, Integer> booked = bookedPerNight.get(type);
        int left = rooms.get(type);
        for (LocalDate night : stay.nights()) {
            left = Math.min(left, rooms.get(type) - booked.getOrDefault(night, 0));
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
