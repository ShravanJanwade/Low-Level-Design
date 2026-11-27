package parkinglot.service;

import java.time.Clock;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.CopyOnWriteArrayList;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.exception.TicketNotFoundException;
import parkinglot.exception.VehicleAlreadyParkedException;
import parkinglot.model.FreeSpots;
import parkinglot.model.ParkingFloor;
import parkinglot.model.ParkingSpot;
import parkinglot.model.Receipt;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.SpotAllocator;

/**
 * Parks vehicles across floors for several gates at once, and tells its listeners how many spots
 * are free after every change. One lock keeps the lot's records consistent.
 */
public final class ParkingLot {
    private final Object lock = new Object();
    private final List<ParkingFloor> floors;
    private final int spotCount;
    private final SpotAllocator allocator;
    private final FeeStrategy fees;
    private final Clock clock;
    private final List<OccupancyListener> listeners = new CopyOnWriteArrayList<>();
    // The three records below always change together, under lock.
    private final Map<String, Ticket> ticketById = new HashMap<>(); // guarded by lock
    private final Map<String, Ticket> ticketBySpotId = new HashMap<>(); // guarded by lock
    private final Set<String> platesInside = new HashSet<>(); // guarded by lock
    private long nextTicketNumber = 1; // guarded by lock
    private long version; // guarded by lock: one more for every park and every exit

    public ParkingLot(List<ParkingFloor> floors, SpotAllocator allocator, FeeStrategy fees, Clock clock) {
        this.floors = checkedFloors(floors);
        this.spotCount = this.floors.stream().mapToInt(floor -> floor.spots().size()).sum();
        this.allocator = Objects.requireNonNull(allocator, "allocator");
        this.fees = Objects.requireNonNull(fees, "fees");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Adds a listener and tells it at once how many spots are free. */
    public void addListener(OccupancyListener listener) {
        Objects.requireNonNull(listener, "listener");
        FreeSpots now;
        synchronized (lock) {
            listeners.add(listener);
            now = freeSpotsNow();
        }
        listener.freeSpotsChanged(now);
    }

    /** Gives the vehicle the spot its allocator chooses and returns its ticket. Safe from any gate. */
    public Ticket park(Vehicle vehicle) {
        Objects.requireNonNull(vehicle, "vehicle");
        Ticket ticket;
        FreeSpots update;
        synchronized (lock) {
            if (platesInside.contains(vehicle.plate())) {
                throw new VehicleAlreadyParkedException(vehicle.plate());
            }
            ParkingSpot spot = chooseSpot(vehicle);
            ticket = new Ticket("T" + nextTicketNumber++, vehicle, spot.id(), clock.instant());
            ticketById.put(ticket.id(), ticket);
            ticketBySpotId.put(spot.id(), ticket);
            platesInside.add(vehicle.plate());
            version++;
            update = freeSpotsNow();
        }
        tellListeners(update);
        return ticket;
    }

    /** Frees the ticket's spot and returns the receipt, priced by the fee strategy. Safe from any gate. */
    public Receipt unpark(String ticketId) {
        Objects.requireNonNull(ticketId, "ticketId");
        Ticket ticket;
        FreeSpots update;
        synchronized (lock) {
            ticket = ticketById.remove(ticketId);
            if (ticket == null) {
                throw new TicketNotFoundException(ticketId);
            }
            ticketBySpotId.remove(ticket.spotId());
            platesInside.remove(ticket.vehicle().plate());
            version++;
            update = freeSpotsNow();
        }
        tellListeners(update);
        Instant exit = clock.instant();
        return new Receipt(ticket, exit, fees.feeCents(ticket, exit));
    }

    /** How many spots are free right now, on every floor. */
    public int freeSpotCount() {
        synchronized (lock) {
            return spotCount - ticketBySpotId.size();
        }
    }

    /** How many spots of one size are free right now, on every floor. */
    public int freeSpotCount(SpotSize size) {
        Objects.requireNonNull(size, "size");
        synchronized (lock) {
            return (int) freeSpots().stream().filter(spot -> spot.size() == size).count();
        }
    }

    /** Asks the allocator for a spot and checks that it chose one of the free ones. Caller holds lock. */
    private ParkingSpot chooseSpot(Vehicle vehicle) {
        List<ParkingSpot> free = freeSpots();
        ParkingSpot spot = allocator.findSpot(vehicle, free)
                .orElseThrow(() -> new NoSpotAvailableException(vehicle));
        if (!free.contains(spot)) {
            throw new IllegalStateException("The allocator chose " + spot.id() + ", which is not free");
        }
        return spot;
    }

    /** Free spots by size, stamped with the current version. Caller holds lock. */
    private FreeSpots freeSpotsNow() {
        Map<SpotSize, Integer> bySize = new EnumMap<>(SpotSize.class);
        for (SpotSize size : SpotSize.values()) {
            bySize.put(size, 0);
        }
        for (ParkingSpot spot : freeSpots()) {
            bySize.merge(spot.size(), 1, Integer::sum);
        }
        return new FreeSpots(version, bySize);
    }

    /** Runs after the lock is released, so a slow listener never holds up a gate. */
    private void tellListeners(FreeSpots update) {
        for (OccupancyListener listener : listeners) {
            listener.freeSpotsChanged(update);
        }
    }

    /** Every spot with no ticket on it, floor by floor. Caller holds lock. */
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
