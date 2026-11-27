package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import carrental.ManualClock;
import carrental.exception.NoCarAvailableException;
import carrental.exception.ReservationNotFoundException;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.strategy.DailyRates;
import carrental.strategy.PricingStrategy;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService, part 1, hidden cases")
class RentalServiceHiddenTest {
    private static final String CITY = "CITY";
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");
    private static final Car KA01 = new Car("KA-01", CarClass.ECONOMY);
    private static final Car KA03 = new Car("KA-03", CarClass.SUV);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final RentalService rentals = oneBranch(List.of(KA01, KA03), new DailyRates(RATES), clock);

    @Test
    @DisplayName("a refused reservation changes nothing and uses up no id")
    void refusalChangesNothing() {
        rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);

        assertThrows(NoCarAvailableException.class, () -> rentals.reserve("Ben", CITY, CarClass.SUV, MARCH_2_TO_5));

        assertEquals("R2", rentals.reserve("Chen", CITY, CarClass.ECONOMY, MARCH_2_TO_5).id());
    }

    @Test
    @DisplayName("a car returned early is free again for the days that are left")
    void earlyReturnFreesTheCar() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(1));
        rentals.returnCar(reservation.id());

        assertEquals("KA-03", rentals.reserve("Ben", CITY, CarClass.SUV, RentalPeriod.of("2026-03-03", "2026-03-05")).plate());
    }

    @Test
    @DisplayName("returning early still charges every day reserved")
    void earlyReturnPaysInFull() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(1));

        assertEquals(27_000, rentals.returnCar(reservation.id()).totalCents());
    }

    @Test
    @DisplayName("a car still out with an earlier rental cannot be picked up for the next one")
    void carStillOut() {
        Reservation first = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);
        Reservation second = rentals.reserve("Ben", CITY, CarClass.SUV, RentalPeriod.of("2026-03-05", "2026-03-07"));
        rentals.pickUp(first.id());
        clock.advance(Duration.ofDays(3));

        assertThrows(IllegalStateException.class, () -> rentals.pickUp(second.id()));
    }

    @Test
    @DisplayName("a car can be picked up on a later day of its reservation, but not on the day it is due back")
    void pickUpWindow() {
        Reservation late = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);
        Reservation missed = rentals.reserve("Ben", CITY, CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-03"));
        clock.advance(Duration.ofDays(1));

        rentals.pickUp(late.id());
        assertThrows(IllegalStateException.class, () -> rentals.pickUp(missed.id()));
    }

    @Test
    @DisplayName("a reservation cannot be picked up twice")
    void pickUpTwice() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5);
        rentals.pickUp(reservation.id());

        assertThrows(IllegalStateException.class, () -> rentals.pickUp(reservation.id()));
    }

    @Test
    @DisplayName("an unknown reservation id throws ReservationNotFoundException, and findReservation finds nothing")
    void unknownReservation() {
        assertThrows(ReservationNotFoundException.class, () -> rentals.pickUp("R9"));
        assertThrows(ReservationNotFoundException.class, () -> rentals.returnCar("R9"));
        assertTrue(rentals.findReservation("R9").isEmpty());
    }

    @Test
    @DisplayName("a rental cannot start in the past, and needs the customer's name")
    void badReservations() {
        assertThrows(IllegalArgumentException.class,
                () -> rentals.reserve("Asha", CITY, CarClass.SUV, RentalPeriod.of("2026-03-01", "2026-03-04")));
        assertThrows(IllegalArgumentException.class, () -> rentals.reserve(" ", CITY, CarClass.SUV, MARCH_2_TO_5));
        assertThrows(NullPointerException.class, () -> rentals.reserve(null, CITY, CarClass.SUV, MARCH_2_TO_5));
    }

    @Test
    @DisplayName("a plate listed twice and a missing or negative rate are rejected")
    void badConfiguration() {
        assertThrows(IllegalArgumentException.class,
                () -> oneBranch(List.of(KA01, new Car("KA-01", CarClass.SUV)), new DailyRates(RATES), clock));
        assertThrows(IllegalArgumentException.class,
                () -> new DailyRates(Map.of(CarClass.ECONOMY, 4_000L, CarClass.SUV, 9_000L)));
        assertThrows(IllegalArgumentException.class,
                () -> new DailyRates(Map.of(CarClass.ECONOMY, -1L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L)));
    }

    @Test
    @DisplayName("a class with no cars in the fleet is never reserved")
    void classWithoutCars() {
        assertTrue(rentals.availableCars(CITY, CarClass.COMPACT, MARCH_2_TO_5).isEmpty());
        assertThrows(NoCarAvailableException.class, () -> rentals.reserve("Asha", CITY, CarClass.COMPACT, MARCH_2_TO_5));
    }

    /** Part 3 gives every car a branch, so these earlier tests run at one branch. */
    private static RentalService oneBranch(List<Car> cars, PricingStrategy pricing, Clock clock) {
        return new RentalService(Map.of(CITY, cars), pricing, clock);
    }
}
