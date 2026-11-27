package carrental;

import carrental.model.AddOn;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.service.RentalService;
import carrental.strategy.DailyRates;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Runs parts 1 and 2: a rental with add-ons on its receipt, and a late return that pays a fee. */
public final class Main {
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        List<Car> fleet = List.of(
                new Car("KA-01", CarClass.ECONOMY), new Car("KA-02", CarClass.ECONOMY), new Car("KA-03", CarClass.SUV));
        RentalService rentals = new RentalService(fleet, new DailyRates(RATES), clock);

        Reservation asha = rentals.reserve("Asha", CarClass.SUV, RentalPeriod.of("2026-03-02", "2026-03-05"),
                Set.of(AddOn.GPS, AddOn.INSURANCE));
        describe(asha);
        Reservation ben = rentals.reserve("Ben", CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-04"));
        describe(ben);
        rentals.pickUp(asha.id());
        rentals.pickUp(ben.id());
        System.out.println(today(clock) + ": Asha and Ben pick up " + asha.plate() + " and " + ben.plate());

        clock.advance(Duration.ofDays(3));
        describe(today(clock), "Asha", rentals.returnCar(asha.id()));
        clock.advance(Duration.ofDays(1));
        describe(today(clock), "Ben", rentals.returnCar(ben.id()));
    }

    private static void describe(Reservation reservation) {
        String addOns = reservation.addOns().stream().map(AddOn::label).collect(Collectors.joining(", "));
        System.out.println(reservation.id() + ": " + reservation.customer() + " reserves " + reservation.carClass()
                + " from " + reservation.period() + (addOns.isEmpty() ? "" : " with " + addOns)
                + ", car " + reservation.plate());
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
