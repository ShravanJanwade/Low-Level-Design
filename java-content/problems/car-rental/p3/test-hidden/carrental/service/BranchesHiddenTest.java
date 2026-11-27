package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import carrental.ManualClock;
import carrental.exception.NoCarAvailableException;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.strategy.DailyRates;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService, part 3, hidden cases")
class BranchesHiddenTest {
    private static final String AIRPORT = "AIRPORT";
    private static final String CITY = "CITY";
    private static final String HARBOUR = "HARBOUR";
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");
    private static final Car KA01 = new Car("KA-01", CarClass.ECONOMY);
    private static final Car KA02 = new Car("KA-02", CarClass.ECONOMY);
    private static final Car KA03 = new Car("KA-03", CarClass.SUV);

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final RentalService rentals = new RentalService(
            Map.of(AIRPORT, List.of(KA01, KA03), CITY, List.of(KA02), HARBOUR, List.of()), new DailyRates(RATES), clock);

    @Test
    @DisplayName("transferring a car to the branch it already stands at is refused")
    void sameBranch() {
        assertThrows(IllegalArgumentException.class, () -> rentals.transfer("KA-03", AIRPORT));
    }

    @Test
    @DisplayName("an unknown branch or plate is refused")
    void unknownNames() {
        assertThrows(IllegalArgumentException.class, () -> rentals.reserve("Asha", "PORT", CarClass.SUV, MARCH_2_TO_5));
        assertThrows(IllegalArgumentException.class, () -> rentals.availableCars("PORT", CarClass.SUV, MARCH_2_TO_5));
        assertThrows(IllegalArgumentException.class, () -> rentals.transfer("KA-03", "PORT"));
        assertThrows(IllegalArgumentException.class, () -> rentals.transfer("KA-99", CITY));
        assertThrows(IllegalArgumentException.class, () -> rentals.branchOf("KA-99"));
    }

    @Test
    @DisplayName("a plate listed at two branches, a blank branch name, or no branches at all is refused")
    void badFleets() {
        DailyRates pricing = new DailyRates(RATES);

        assertThrows(IllegalArgumentException.class,
                () -> new RentalService(Map.of(AIRPORT, List.of(KA01), CITY, List.of(KA01)), pricing, clock));
        assertThrows(IllegalArgumentException.class, () -> new RentalService(Map.of(" ", List.of(KA01)), pricing, clock));
        assertThrows(IllegalArgumentException.class, () -> new RentalService(Map.of(), pricing, clock));
    }

    @Test
    @DisplayName("the refusal lists every other branch with a free car, by name, and none when no branch has one")
    void refusalListsBranches() {
        rentals.transfer("KA-01", HARBOUR);

        NoCarAvailableException noEconomy = assertThrows(NoCarAvailableException.class,
                () -> rentals.reserve("Asha", AIRPORT, CarClass.ECONOMY, MARCH_2_TO_5));
        NoCarAvailableException noCompact = assertThrows(NoCarAvailableException.class,
                () -> rentals.reserve("Ben", CITY, CarClass.COMPACT, MARCH_2_TO_5));

        assertEquals(List.of(CITY, HARBOUR), noEconomy.otherBranches());
        assertEquals(List.of(), noCompact.otherBranches());
    }

    @Test
    @DisplayName("a car out on the road cannot be transferred")
    void carOnTheRoad() {
        Reservation reservation = rentals.reserve("Asha", AIRPORT, CarClass.SUV, MARCH_2_TO_5);
        rentals.pickUp(reservation.id());

        assertThrows(IllegalStateException.class, () -> rentals.transfer("KA-03", CITY));
    }

    @Test
    @DisplayName("a branch may start with no cars and receive one by transfer")
    void emptyBranch() {
        assertEquals(List.of(), rentals.availableCars(HARBOUR, CarClass.SUV, MARCH_2_TO_5));

        rentals.transfer("KA-03", HARBOUR);

        assertEquals(List.of(KA03), rentals.availableCars(HARBOUR, CarClass.SUV, MARCH_2_TO_5));
    }

    @Test
    @DisplayName("a refusal at one branch leaves every branch as it was")
    void refusalChangesNothing() {
        assertThrows(NoCarAvailableException.class, () -> rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5));

        assertEquals(AIRPORT, rentals.branchOf("KA-03"));
        assertEquals("R1", rentals.reserve("Ben", AIRPORT, CarClass.SUV, MARCH_2_TO_5).id());
    }
}
