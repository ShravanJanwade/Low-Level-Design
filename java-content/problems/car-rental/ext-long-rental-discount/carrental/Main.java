package carrental;

import carrental.exception.NoCarAvailableException;
import carrental.model.AddOn;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.model.Transfer;
import carrental.service.RentalService;
import carrental.strategy.DailyRates;
import carrental.strategy.LongRentalDiscount;
import carrental.strategy.PricingStrategy;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Runs every part with 10% off rentals of a week or more: branches, a transfer, add-ons and a late return. */
public final class Main {
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final String AIRPORT = "AIRPORT";
    private static final String CITY = "CITY";
    private static final int WEEK = 7;
    private static final long TEN_PERCENT = 10;

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        Map<String, List<Car>> fleet = Map.of(
                AIRPORT, List.of(new Car("KA-01", CarClass.ECONOMY), new Car("KA-03", CarClass.SUV)),
                CITY, List.of(new Car("KA-02", CarClass.ECONOMY)));
        PricingStrategy pricing = new LongRentalDiscount(new DailyRates(RATES), WEEK, TEN_PERCENT);
        RentalService rentals = new RentalService(fleet, pricing, clock);
        RentalPeriod period = RentalPeriod.of("2026-03-02", "2026-03-05");
        Set<AddOn> extras = Set.of(AddOn.GPS, AddOn.INSURANCE);

        Reservation asha = rentals.reserve("Asha", CITY, CarClass.ECONOMY, period);
        describe(rentals, asha);
        try {
            rentals.reserve("Ben", CITY, CarClass.SUV, period, extras);
        } catch (NoCarAvailableException none) {
            System.out.println("Refused Ben: " + none.getMessage());
        }
        Transfer transfer = rentals.transfer("KA-03", CITY);
        System.out.println(transfer.date() + ": " + transfer.plate() + " moves from " + transfer.fromBranch()
                + " to " + transfer.toBranch());
        Reservation ben = rentals.reserve("Ben", CITY, CarClass.SUV, period, extras);
        describe(rentals, ben);
        try {
            rentals.transfer("KA-03", AIRPORT);
        } catch (IllegalStateException busy) {
            System.out.println("Refused transfer: " + busy.getMessage());
        }

        Reservation chen = rentals.reserve("Chen", AIRPORT, CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-09"));
        describe(rentals, chen);

        rentals.pickUp(asha.id());
        rentals.pickUp(ben.id());
        rentals.pickUp(chen.id());
        System.out.println(today(clock) + ": Asha, Ben and Chen pick up " + asha.plate() + ", " + ben.plate()
                + " and " + chen.plate());
        clock.advance(Duration.ofDays(3));
        describe(today(clock), "Ben", rentals.returnCar(ben.id()));
        clock.advance(Duration.ofDays(2));
        describe(today(clock), "Asha", rentals.returnCar(asha.id()));
        clock.advance(Duration.ofDays(2));
        describe(today(clock), "Chen", rentals.returnCar(chen.id()));
    }

    private static void describe(RentalService rentals, Reservation reservation) {
        String addOns = reservation.addOns().stream().map(AddOn::label).collect(Collectors.joining(", "));
        System.out.println(reservation.id() + ": " + reservation.customer() + " reserves " + reservation.carClass()
                + " at " + rentals.branchOf(reservation.plate()) + " from " + reservation.period()
                + (addOns.isEmpty() ? "" : " with " + addOns) + ", car " + reservation.plate());
    }

    private static void describe(LocalDate day, String customer, Receipt receipt) {
        String lines = receipt.lines().stream()
                .map(line -> line.item() + " " + dollars(line.cents()))
                .collect(Collectors.joining(", "));
        System.out.println(day + ": " + customer + " returns " + receipt.plate() + ": " + lines
                + "; total " + dollars(receipt.totalCents()));
    }

    private static LocalDate today(ManualClock clock) {
        return LocalDate.ofInstant(clock.instant(), clock.getZone());
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
