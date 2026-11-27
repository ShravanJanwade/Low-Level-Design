package parkinglot.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.exception.TicketNotFoundException;
import parkinglot.exception.VehicleAlreadyParkedException;
import parkinglot.model.ParkingFloor;
import parkinglot.model.Receipt;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.SpotAllocator;

/** Parks vehicles on one floor of numbered spots, issues tickets and charges by the started hour. */
public final class ParkingLot {
    private static final int FLOOR = 1;

    private final List<String> spotIds = new ArrayList<>();
    private final Map<String, Ticket> ticketBySpotId = new HashMap<>();
    private final Map<String, Ticket> ticketById = new HashMap<>();
    private final Set<String> platesInside = new HashSet<>();
    private final long centsPerHour;
    private final Clock clock;
    private long nextTicketNumber = 1;

    public ParkingLot(int spotCount, long centsPerHour, Clock clock) {
        if (spotCount < 1) {
            throw new IllegalArgumentException("A lot needs at least one spot, got " + spotCount);
        }
        if (centsPerHour < 0) {
            throw new IllegalArgumentException("The hourly rate cannot be negative, got " + centsPerHour);
        }
        this.centsPerHour = centsPerHour;
        this.clock = Objects.requireNonNull(clock, "clock");
        for (int number = 1; number <= spotCount; number++) {
            spotIds.add(FLOOR + "-" + number);
        }
    }

    /** Part 2: a lot of several floors that asks its allocator for spots and its fee strategy for prices. */
    public ParkingLot(List<ParkingFloor> floors, SpotAllocator allocator, FeeStrategy fees, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 2: build the lot from its floors, allocator, fee strategy and clock");
    }

    /** Gives the vehicle the lowest-numbered free spot and returns its ticket. */
    public Ticket park(Vehicle vehicle) {
        Objects.requireNonNull(vehicle, "vehicle");
        if (platesInside.contains(vehicle.plate())) {
            throw new VehicleAlreadyParkedException(vehicle.plate());
        }
        String spotId = firstFreeSpot(vehicle);
        Ticket ticket = new Ticket("T" + nextTicketNumber++, vehicle, spotId, clock.instant());
        ticketBySpotId.put(spotId, ticket);
        ticketById.put(ticket.id(), ticket);
        platesInside.add(vehicle.plate());
        return ticket;
    }

    /** Frees the ticket's spot and returns the receipt with the fee. */
    public Receipt unpark(String ticketId) {
        Objects.requireNonNull(ticketId, "ticketId");
        Ticket ticket = ticketById.remove(ticketId);
        if (ticket == null) {
            throw new TicketNotFoundException(ticketId);
        }
        ticketBySpotId.remove(ticket.spotId());
        platesInside.remove(ticket.vehicle().plate());
        Instant exit = clock.instant();
        return new Receipt(ticket, exit, feeCents(Duration.between(ticket.entryTime(), exit)));
    }

    /** How many spots are free right now. */
    public int freeSpotCount() {
        return spotIds.size() - ticketBySpotId.size();
    }

    /** Part 2: how many spots of one size are free right now, on every floor. */
    public int freeSpotCount(SpotSize size) {
        throw new UnsupportedOperationException("Part 2: count the free spots of one size");
    }

    private String firstFreeSpot(Vehicle vehicle) {
        for (String spotId : spotIds) {
            if (!ticketBySpotId.containsKey(spotId)) {
                return spotId;
            }
        }
        throw new NoSpotAvailableException(vehicle);
    }

    /** Each started hour costs the hourly rate, and every stay pays for at least one hour. */
    private long feeCents(Duration stay) {
        long hours = stay.toHours();
        if (stay.compareTo(Duration.ofHours(hours)) > 0) {
            hours++;
        }
        return Math.max(1, hours) * centsPerHour;
    }
}
