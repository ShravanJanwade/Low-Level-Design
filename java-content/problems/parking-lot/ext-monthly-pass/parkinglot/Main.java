package parkinglot;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.model.ParkingFloor;
import parkinglot.model.Receipt;
import parkinglot.model.SpotSize;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.service.ParkingLot;
import parkinglot.strategy.BestFitAllocator;
import parkinglot.strategy.FeeStrategy;
import parkinglot.strategy.HourlyFeeStrategy;
import parkinglot.strategy.MonthlyPassFeeStrategy;

/** Runs every part with monthly passes: a pass holder leaves for free while a truck pays by the hour. */
public final class Main {
    private static final Map<VehicleType, Long> RATES =
            Map.of(VehicleType.MOTORCYCLE, 100L, VehicleType.CAR, 200L, VehicleType.TRUCK, 400L);
    private static final int GATES = 4;
    private static final Set<String> PASS_HOLDERS = Set.of("CAR-1");

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        List<ParkingFloor> floors = List.of(
                ParkingFloor.of(1, SpotSize.SMALL, SpotSize.COMPACT, SpotSize.COMPACT, SpotSize.LARGE),
                ParkingFloor.of(2, SpotSize.COMPACT, SpotSize.LARGE));
        FeeStrategy fees = new MonthlyPassFeeStrategy(PASS_HOLDERS, new HourlyFeeStrategy(RATES));
        ParkingLot lot = new ParkingLot(floors, new BestFitAllocator(), fees, clock);
        System.out.println("Floor 1: SMALL, COMPACT, COMPACT, LARGE. Floor 2: COMPACT, LARGE.");
        printRates();
        System.out.println("Monthly pass holders park free: " + PASS_HOLDERS);

        Ticket passHolder = park(lot, clock, new Vehicle("CAR-1", VehicleType.CAR)).orElseThrow();
        park(lot, clock, new Vehicle("CAR-2", VehicleType.CAR));
        park(lot, clock, new Vehicle("CAR-3", VehicleType.CAR));
        Ticket truck = park(lot, clock, new Vehicle("TRUCK-1", VehicleType.TRUCK)).orElseThrow();
        park(lot, clock, new Vehicle("CAR-4", VehicleType.CAR));
        park(lot, clock, new Vehicle("TRUCK-2", VehicleType.TRUCK));
        printFreeSpots(lot);

        clock.advance(Duration.ofMinutes(150));
        leave(lot, clock, truck);
        leave(lot, clock, passHolder);
        park(lot, clock, new Vehicle("TRUCK-2", VehicleType.TRUCK));

        gatesAtOnce(clock);
    }

    /** Ten cars arrive at four gates at the same time; eight spots are free. */
    private static void gatesAtOnce(ManualClock clock) throws InterruptedException, ExecutionException {
        SpotSize[] eightCompact = new SpotSize[8];
        Arrays.fill(eightCompact, SpotSize.COMPACT);
        List<ParkingFloor> oneFloor = List.of(ParkingFloor.of(1, eightCompact));
        ParkingLot lot = new ParkingLot(oneFloor, new BestFitAllocator(), new HourlyFeeStrategy(RATES), clock);
        List<Callable<Optional<Ticket>>> arrivals = new ArrayList<>();
        for (int i = 1; i <= 10; i++) {
            Vehicle car = new Vehicle("GATE-CAR-" + i, VehicleType.CAR);
            arrivals.add(() -> tryToPark(lot, car));
        }
        ExecutorService gates = Executors.newFixedThreadPool(GATES);
        Set<String> spots = new HashSet<>();
        int parked = 0;
        int turnedAway = 0;
        try {
            for (Future<Optional<Ticket>> result : gates.invokeAll(arrivals)) {
                Optional<Ticket> ticket = result.get();
                if (ticket.isPresent()) {
                    parked++;
                    spots.add(ticket.get().spotId());
                } else {
                    turnedAway++;
                }
            }
        } finally {
            gates.shutdown();
            gates.awaitTermination(5, TimeUnit.SECONDS);
        }
        System.out.println("10 cars at " + GATES + " gates at once: " + parked + " parked in "
                + spots.size() + " different spots, " + turnedAway + " turned away, "
                + lot.freeSpotCount() + " spots free");
    }

    private static Optional<Ticket> tryToPark(ParkingLot lot, Vehicle vehicle) {
        try {
            return Optional.of(lot.park(vehicle));
        } catch (NoSpotAvailableException full) {
            return Optional.empty();
        }
    }

    private static Optional<Ticket> park(ParkingLot lot, ManualClock clock, Vehicle vehicle) {
        Optional<Ticket> ticket = tryToPark(lot, vehicle);
        String outcome = ticket.map(t -> "parks in " + t.spotId() + " with ticket " + t.id())
                .orElse("is turned away: no free spot fits it");
        System.out.println(time(clock) + " " + vehicle.plate() + " (" + vehicle.type() + ") " + outcome);
        return ticket;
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
