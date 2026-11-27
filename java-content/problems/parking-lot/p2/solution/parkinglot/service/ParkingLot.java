package parkinglot.service;

import java.time.Clock;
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
import parkinglot.model.ParkingSpot;
import parkinglot.model.Receipt;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.SpotAllocator;

/** Parks vehicles across floors: the allocator picks each spot and the fee strategy prices each stay. */
public final class ParkingLot {
    private final List<ParkingFloor> floors;
    private final int spotCount;
    private final SpotAllocator allocator;
    private final FeeStrategy fees;
    private final Clock clock;
    private final Map<String, Ticket> ticketById = new HashMap<>();
    private final Map<String, Ticket> ticketBySpotId = new HashMap<>();
    private final Set<String> platesInside = new HashSet<>();
    private long nextTicketNumber = 1;

    public ParkingLot(List<ParkingFloor> floors, SpotAllocator allocator, FeeStrategy fees, Clock clock) {
        this.floors = checkedFloors(floors);
        this.spotCount = this.floors.stream().mapToInt(floor -> floor.spots().size()).sum();
        this.allocator = Objects.requireNonNull(allocator, "allocator");
        this.fees = Objects.requireNonNull(fees, "fees");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Gives the vehicle the spot its allocator chooses and returns its ticket. */
    public Ticket park(Vehicle vehicle) {
        Objects.requireNonNull(vehicle, "vehicle");
        if (platesInside.contains(vehicle.plate())) {
            throw new VehicleAlreadyParkedException(vehicle.plate());
        }
        ParkingSpot spot = chooseSpot(vehicle);
        Ticket ticket = new Ticket("T" + nextTicketNumber++, vehicle, spot.id(), clock.instant());
        ticketById.put(ticket.id(), ticket);
        ticketBySpotId.put(spot.id(), ticket);
        platesInside.add(vehicle.plate());
        return ticket;
    }

    /** Frees the ticket's spot and returns the receipt, priced by the fee strategy. */
    public Receipt unpark(String ticketId) {
        Objects.requireNonNull(ticketId, "ticketId");
        Ticket ticket = ticketById.remove(ticketId);
        if (ticket == null) {
            throw new TicketNotFoundException(ticketId);
        }
        ticketBySpotId.remove(ticket.spotId());
        platesInside.remove(ticket.vehicle().plate());
        Instant exit = clock.instant();
        return new Receipt(ticket, exit, fees.feeCents(ticket, exit));
    }

    /** How many spots are free right now, on every floor. */
    public int freeSpotCount() {
        return spotCount - ticketBySpotId.size();
    }

    /** How many spots of one size are free right now, on every floor. */
    public int freeSpotCount(SpotSize size) {
        Objects.requireNonNull(size, "size");
        return (int) freeSpots().stream().filter(spot -> spot.size() == size).count();
    }

    /** Asks the allocator for a spot and checks that it chose one of the free ones. */
    private ParkingSpot chooseSpot(Vehicle vehicle) {
        List<ParkingSpot> free = freeSpots();
        ParkingSpot spot = allocator.findSpot(vehicle, free)
                .orElseThrow(() -> new NoSpotAvailableException(vehicle));
        if (!free.contains(spot)) {
            throw new IllegalStateException("The allocator chose " + spot.id() + ", which is not free");
        }
        return spot;
    }

    private List<ParkingSpot> freeSpots() {
        List<ParkingSpot> free = new ArrayList<>();
        for (ParkingFloor floor : floors) {
            for (ParkingSpot spot : floor.spots()) {
                if (!ticketBySpotId.containsKey(spot.id())) {
                    free.add(spot);
                }
            }
        }
        return List.copyOf(free);
    }

    private static List<ParkingFloor> checkedFloors(List<ParkingFloor> floors) {
        List<ParkingFloor> copy = List.copyOf(Objects.requireNonNull(floors, "floors"));
        if (copy.isEmpty()) {
            throw new IllegalArgumentException("A lot needs at least one floor");
        }
        Set<Integer> numbers = new HashSet<>();
        for (ParkingFloor floor : copy) {
            if (!numbers.add(floor.number())) {
                throw new IllegalArgumentException("Floor " + floor.number() + " is listed twice");
            }
        }
        return copy;
    }
}
