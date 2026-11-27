package parkinglot;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.Optional;
import parkinglot.exception.NoSpotAvailableException;
import parkinglot.model.Receipt;
import parkinglot.model.Ticket;
import parkinglot.model.Vehicle;
import parkinglot.model.VehicleType;
import parkinglot.service.ParkingLot;

/** Runs part 1: three cars fill one floor, a fourth is turned away, and the first one leaves and pays. */
public final class Main {
    private static final long CENTS_PER_HOUR = 200;

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        ParkingLot lot = new ParkingLot(3, CENTS_PER_HOUR, clock);
        System.out.println("One floor, 3 spots, " + dollars(CENTS_PER_HOUR) + " per started hour");

        Ticket first = park(lot, clock, new Vehicle("KA-01", VehicleType.CAR)).orElseThrow();
        park(lot, clock, new Vehicle("KA-02", VehicleType.MOTORCYCLE));
        park(lot, clock, new Vehicle("KA-03", VehicleType.TRUCK));
        clock.advance(Duration.ofMinutes(15));
        park(lot, clock, new Vehicle("KA-04", VehicleType.CAR));

        clock.advance(Duration.ofMinutes(135));
        Receipt receipt = lot.unpark(first.id());
        long minutes = Duration.between(first.entryTime(), receipt.exitTime()).toMinutes();
        System.out.println(time(clock) + " " + first.id() + " leaves " + first.spotId()
                + " after " + minutes + " minutes and pays " + dollars(receipt.feeCents()));
        park(lot, clock, new Vehicle("KA-04", VehicleType.CAR));
        System.out.println("Free spots: " + lot.freeSpotCount());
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

    private static LocalTime time(ManualClock clock) {
        return LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
