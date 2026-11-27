package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import carrental.ManualClock;
import carrental.exception.NoCarAvailableException;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.model.Transfer;
import carrental.strategy.DailyRates;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService, part 3: branches and transfers")
class BranchesTest {
    private static final String AIRPORT = "AIRPORT";
    private static final String CITY = "CITY";
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");
    private static final Car KA01 = new Car("KA-01", CarClass.ECONOMY);
    private static final Car KA02 = new Car("KA-02", CarClass.ECONOMY);
    private static final Car KA03 = new Car("KA-03", CarClass.SUV);
    private static final Car KA04 = new Car("KA-04", CarClass.SUV);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final RentalService rentals = new RentalService(
            Map.of(AIRPORT, List.of(KA04, KA01, KA03), CITY, List.of(KA02)), new DailyRates(RATES), clock);

    @Test
    @DisplayName("a reservation takes a free car at its own branch, never one at another branch")
    void ownBranchOnly() {
        assertEquals("KA-02", rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5).plate());

        assertThrows(NoCarAvailableException.class, () -> rentals.reserve("Ben", CITY, CarClass.ECONOMY, MARCH_2_TO_5));
    }

    @Test
    @DisplayName("when a branch has no free car, the refusal names the branches that have one")
    void refusalNamesOtherBranches() {
        NoCarAvailableException refusal = assertThrows(NoCarAvailableException.class,
                () -> rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5));

        assertEquals(List.of(AIRPORT), refusal.otherBranches());
    }

    @Test
    @DisplayName("a car transferred to another branch can be reserved there")
    void transferThenReserve() {
        Transfer transfer = rentals.transfer("KA-03", CITY);

        assertEquals(new Transfer("KA-03", AIRPORT, CITY, LocalDate.parse("2026-03-02")), transfer);
        assertEquals(CITY, rentals.branchOf("KA-03"));
        assertEquals("KA-03", rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5).plate());
    }

    @Test
    @DisplayName("a car with an open reservation cannot be transferred")
    void reservedCarStays() {
        Reservation reservation = rentals.reserve("Asha", AIRPORT, CarClass.SUV, MARCH_2_TO_5);

        assertThrows(IllegalStateException.class, () -> rentals.transfer(reservation.plate(), CITY));
        assertEquals(AIRPORT, rentals.branchOf(reservation.plate()));
    }

    @Test
    @DisplayName("a returned car can be transferred again")
    void returnedCarMoves() {
        Reservation reservation = rentals.reserve("Asha", AIRPORT, CarClass.SUV, MARCH_2_TO_5);
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(3));
        rentals.returnCar(reservation.id());

        rentals.transfer(reservation.plate(), CITY);

        assertEquals(CITY, rentals.branchOf(reservation.plate()));
    }

    @Test
    @DisplayName("availableCars lists only the branch's free cars of the class, by plate")
    void availableAtBranch() {
        rentals.reserve("Asha", AIRPORT, CarClass.SUV, MARCH_2_TO_5);

        assertEquals(List.of(KA04), rentals.availableCars(AIRPORT, CarClass.SUV, MARCH_2_TO_5));
        assertEquals(List.of(), rentals.availableCars(CITY, CarClass.SUV, MARCH_2_TO_5));
    }
}
