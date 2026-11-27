package carrental;

import carrental.exception.NoCarAvailableException;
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
import java.util.Optional;

/** Runs part 1: two economy cars reserved, a third customer refused, then a pick-up and a return. */
public final class Main {
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        List<Car> fleet = List.of(
                new Car("KA-01", CarClass.ECONOMY), new Car("KA-02", CarClass.ECONOMY), new Car("KA-03", CarClass.SUV));
        RentalService rentals = new RentalService(fleet, new DailyRates(RATES), clock);

        Reservation asha = reserve(rentals, "Asha", CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-05")).orElseThrow();
        reserve(rentals, "Ben", CarClass.ECONOMY, RentalPeriod.of("2026-03-03", "2026-03-06"));
        reserve(rentals, "Chen", CarClass.ECONOMY, RentalPeriod.of("2026-03-04", "2026-03-05"));
        reserve(rentals, "Dara", CarClass.ECONOMY, RentalPeriod.of("2026-03-05", "2026-03-07"));

        rentals.pickUp(asha.id());
        System.out.println(today(clock) + ": Asha picks up " + asha.plate());
        clock.advance(Duration.ofDays(3));
        Receipt receipt = rentals.returnCar(asha.id());
        System.out.println(today(clock) + ": Asha returns " + receipt.plate() + " and pays " + dollars(receipt.totalCents()));
    }

    private static Optional<Reservation> reserve(RentalService rentals, String customer, CarClass carClass, RentalPeriod period) {
        try {
            Reservation reservation = rentals.reserve(customer, carClass, period);
            System.out.println(reservation.id() + ": " + customer + " reserves " + carClass + " from " + period
                    + ", car " + reservation.plate());
            return Optional.of(reservation);
        } catch (NoCarAvailableException none) {
            System.out.println("Refused " + customer + ": " + none.getMessage());
            return Optional.empty();
        }
    }

    private static LocalDate today(ManualClock clock) {
        return LocalDate.ofInstant(clock.instant(), clock.getZone());
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
