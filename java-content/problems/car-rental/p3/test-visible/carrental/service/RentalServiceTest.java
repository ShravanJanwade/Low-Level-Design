package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import carrental.ManualClock;
import carrental.exception.NoCarAvailableException;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.ChargeLine;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.model.ReservationStatus;
import carrental.strategy.DailyRates;
import carrental.strategy.PricingStrategy;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService, part 1 rules")
class RentalServiceTest {
    private static final String CITY = "CITY";
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");
    private static final Car KA01 = new Car("KA-01", CarClass.ECONOMY);
    private static final Car KA02 = new Car("KA-02", CarClass.ECONOMY);
    private static final Car KA03 = new Car("KA-03", CarClass.SUV);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final RentalService rentals = oneBranch(List.of(KA02, KA01, KA03), new DailyRates(RATES), clock);

    @Test
    @DisplayName("a reservation takes the free car of its class with the lowest plate")
    void lowestPlate() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5);

        assertEquals("KA-01", reservation.plate());
        assertEquals(ReservationStatus.RESERVED, reservation.status());
    }

    @Test
    @DisplayName("a car reserved for some of the same days goes to no one else")
    void overlappingDays() {
        rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5);
        rentals.reserve("Ben", CITY, CarClass.ECONOMY, RentalPeriod.of("2026-03-04", "2026-03-08"));

        assertThrows(NoCarAvailableException.class,
                () -> rentals.reserve("Chen", CITY, CarClass.ECONOMY, RentalPeriod.of("2026-03-03", "2026-03-05")));
    }

    @Test
    @DisplayName("a car due back on the 5th can be reserved again from the 5th")
    void backToBack() {
        rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);

        Reservation next = rentals.reserve("Ben", CITY, CarClass.SUV, RentalPeriod.of("2026-03-05", "2026-03-07"));

        assertEquals("KA-03", next.plate());
    }

    @Test
    @DisplayName("picking up hands the car over, and returning it charges every day reserved")
    void pickUpAndReturn() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);

        assertEquals(ReservationStatus.PICKED_UP, rentals.pickUp(reservation.id()).status());
        clock.advance(Duration.ofDays(3));
        Receipt receipt = rentals.returnCar(reservation.id());

        assertEquals(new Receipt("R1", "KA-03", List.of(new ChargeLine("SUV rental", 27_000))), receipt);
        assertEquals(ReservationStatus.RETURNED, rentals.findReservation("R1").orElseThrow().status());
    }

    @Test
    @DisplayName("a car cannot be picked up before the first day of its reservation")
    void tooEarly() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, RentalPeriod.of("2026-03-04", "2026-03-06"));

        assertThrows(IllegalStateException.class, () -> rentals.pickUp(reservation.id()));
    }

    @Test
    @DisplayName("a car that was never picked up cannot be returned")
    void returnWithoutPickUp() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);

        assertThrows(IllegalStateException.class, () -> rentals.returnCar(reservation.id()));
    }

    @Test
    @DisplayName("reservations get the ids R1, R2 and so on")
    void ids() {
        assertEquals("R1", rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5).id());
        assertEquals("R2", rentals.reserve("Ben", CITY, CarClass.SUV, MARCH_2_TO_5).id());
    }

    @Test
    @DisplayName("availableCars lists the free cars of a class, by plate")
    void availableCars() {
        rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5);

        assertEquals(List.of(KA02), rentals.availableCars(CITY, CarClass.ECONOMY, RentalPeriod.of("2026-03-04", "2026-03-06")));
        assertEquals(List.of(KA01, KA02), rentals.availableCars(CITY, CarClass.ECONOMY, RentalPeriod.of("2026-03-05", "2026-03-06")));
    }

    @Test
    @DisplayName("DailyRates charges the class's rate for every day")
    void dailyRates() {
        assertEquals(12_000, new DailyRates(RATES).priceCents(CarClass.ECONOMY, MARCH_2_TO_5));
    }

    /** Part 3 gives every car a branch, so these earlier tests run at one branch. */
    private static RentalService oneBranch(List<Car> cars, PricingStrategy pricing, Clock clock) {
        return new RentalService(Map.of(CITY, cars), pricing, clock);
    }
}
