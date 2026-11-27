package parkinglot;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.model.ParkingFloor;
import parkinglot.model.Receipt;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.service.ParkingLot;
import parkinglot.strategy.BestFitAllocator;
import parkinglot.strategy.HourlyFeeStrategy;

/** Runs part 2: two floors of mixed spots, best-fit allocation and hourly rates by vehicle type. */
public final class Main {
    private static final Map<VehicleType, Long> RATES =
            Map.of(VehicleType.MOTORCYCLE, 100L, VehicleType.CAR, 200L, VehicleType.TRUCK, 400L);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        List<ParkingFloor> floors = List.of(
                ParkingFloor.of(1, SpotSize.SMALL, SpotSize.COMPACT, SpotSize.COMPACT, SpotSize.LARGE),
                ParkingFloor.of(2, SpotSize.COMPACT, SpotSize.LARGE));
        ParkingLot lot = new ParkingLot(floors, new BestFitAllocator(), new HourlyFeeStrategy(RATES), clock);
        System.out.println("Floor 1: SMALL, COMPACT, COMPACT, LARGE. Floor 2: COMPACT, LARGE.");
        printRates();

        park(lot, clock, new Vehicle("CAR-1", VehicleType.CAR));
        park(lot, clock, new Vehicle("CAR-2", VehicleType.CAR));
        park(lot, clock, new Vehicle("CAR-3", VehicleType.CAR));
        Ticket truck = park(lot, clock, new Vehicle("TRUCK-1", VehicleType.TRUCK)).orElseThrow();
        park(lot, clock, new Vehicle("CAR-4", VehicleType.CAR));
        park(lot, clock, new Vehicle("TRUCK-2", VehicleType.TRUCK));
        printFreeSpots(lot);
        park(lot, clock, new Vehicle("MOTO-1", VehicleType.MOTORCYCLE));

        clock.advance(Duration.ofMinutes(150));
        leave(lot, clock, truck);
        park(lot, clock, new Vehicle("TRUCK-2", VehicleType.TRUCK));
    }

    private static Optional<Ticket> park(ParkingLot lot, ManualClock clock, Vehicle vehicle) {
        try {
            Ticket ticket = lot.park(vehicle);
            System.out.println(time(clock) + " " + vehicle.plate() + " (" + vehicle.type() + ") parks in "
                    + ticket.spotId() + " with ticket " + ticket.id());
            return Optional.of(ticket);
        } catch (NoSpotAvailableException full) {
            System.out.println(time(clock) + " " + full.getMessage());
            return Optional.empty();
        }
    }

    private static void leave(ParkingLot lot, ManualClock clock, Ticket ticket) {
        Receipt receipt = lot.unpark(ticket.id());
        long minutes = Duration.between(ticket.entryTime(), receipt.exitTime()).toMinutes();
        System.out.println(time(clock) + " " + ticket.id() + " leaves " + ticket.spotId()
                + " after " + minutes + " minutes and pays " + dollars(receipt.feeCents()));
    }

    private static void printRates() {
        StringBuilder line = new StringBuilder("Per started hour:");
        for (VehicleType type : VehicleType.values()) {
            line.append(' ').append(type).append(' ').append(dollars(RATES.get(type)));
        }
        System.out.println(line);
    }

    private static void printFreeSpots(ParkingLot lot) {
        StringBuilder line = new StringBuilder("Free spots:");
        for (SpotSize size : SpotSize.values()) {
            line.append(' ').append(size).append(' ').append(lot.freeSpotCount(size));
        }
        System.out.println(line);
    }

    private static LocalTime time(ManualClock clock) {
        return LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
