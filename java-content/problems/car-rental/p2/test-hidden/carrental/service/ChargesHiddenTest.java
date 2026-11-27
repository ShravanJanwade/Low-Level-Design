package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import carrental.ManualClock;
import carrental.model.AddOn;
import carrental.model.Car;
import carrental.model.CarClass;
import carrental.model.ChargeLine;
import carrental.model.Receipt;
import carrental.model.RentalPeriod;
import carrental.model.Reservation;
import carrental.strategy.DailyRates;
import carrental.strategy.PricingStrategy;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService, part 2, hidden cases")
class ChargesHiddenTest {
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");
    private static final List<Car> FLEET = List.of(new Car("KA-01", CarClass.ECONOMY), new Car("KA-03", CarClass.SUV));

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    @Test
    @DisplayName("the late fee rounds half a cent down")
    void lateFeeRoundsDown() {
        RentalService rentals = new RentalService(FLEET, (carClass, period) -> 999L * period.days(), clock);
        Reservation reservation = rentals.reserve("Asha", CarClass.SUV, MARCH_2_TO_5);

        Receipt receipt = returnAfter(rentals, reservation, 4);

        assertEquals(new ChargeLine("Late return", 1_498), receipt.lines().get(1));
    }

    @Test
    @DisplayName("the late days are priced by the pricing strategy, then half again is added")
    void lateDaysUseTheStrategy() {
        PricingStrategy firstDayDearer = (carClass, period) -> 1_000L + 500L * (period.days() - 1);
        RentalService rentals = new RentalService(FLEET, firstDayDearer, clock);
        Reservation reservation = rentals.reserve("Asha", CarClass.SUV, MARCH_2_TO_5);

        Receipt receipt = returnAfter(rentals, reservation, 6);

        assertEquals(new ChargeLine("Late return", 3_000), receipt.lines().get(1));
    }

    @Test
    @DisplayName("add-ons are charged for the days reserved, never for the late days")
    void addOnsForReservedDaysOnly() {
        RentalService rentals = new RentalService(FLEET, new DailyRates(RATES), clock);
        Reservation reservation = rentals.reserve("Asha", CarClass.SUV, MARCH_2_TO_5, Set.of(AddOn.GPS));

        Receipt receipt = returnAfter(rentals, reservation, 5);

        assertEquals(new ChargeLine("GPS", 1_500), receipt.lines().get(1));
    }

    @Test
    @DisplayName("an early return pays for every day reserved and every add-on")
    void earlyReturn() {
        RentalService rentals = new RentalService(FLEET, new DailyRates(RATES), clock);
        Reservation reservation = rentals.reserve("Asha", CarClass.SUV, MARCH_2_TO_5, Set.of(AddOn.INSURANCE));

        Receipt receipt = returnAfter(rentals, reservation, 1);

        assertEquals(31_500, receipt.totalCents());
    }

    @Test
    @DisplayName("a child seat costs $20.00 once, however long the rental")
    void childSeatOnce() {
        RentalService rentals = new RentalService(FLEET, new DailyRates(RATES), clock);
        Reservation reservation =
                rentals.reserve("Asha", CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-09"), Set.of(AddOn.CHILD_SEAT));

        Receipt receipt = returnAfter(rentals, reservation, 7);

        assertEquals(List.of(new ChargeLine("ECONOMY rental", 28_000), new ChargeLine("Child seat", 2_000)), receipt.lines());
    }

    @Test
    @DisplayName("a reservation remembers its add-ons")
    void reservationKeepsAddOns() {
        RentalService rentals = new RentalService(FLEET, new DailyRates(RATES), clock);
        rentals.reserve("Asha", CarClass.SUV, MARCH_2_TO_5, Set.of(AddOn.GPS, AddOn.CHILD_SEAT));

        assertEquals(Set.of(AddOn.GPS, AddOn.CHILD_SEAT), rentals.findReservation("R1").orElseThrow().addOns());
    }

    @Test
    @DisplayName("a missing set of add-ons is refused")
    void addOnsRequired() {
        RentalService rentals = new RentalService(FLEET, new DailyRates(RATES), clock);

        assertThrows(NullPointerException.class, () -> rentals.reserve("Asha", CarClass.SUV, MARCH_2_TO_5, null));
    }

    private Receipt returnAfter(RentalService rentals, Reservation reservation, int days) {
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(days));
        return rentals.returnCar(reservation.id());
    }
}
