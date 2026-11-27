package carrental.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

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
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RentalService, part 2: add-ons and late fees")
class ChargesTest {
    private static final String CITY = "CITY";
    private static final Map<CarClass, Long> RATES =
            Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L);
    private static final RentalPeriod MARCH_2_TO_5 = RentalPeriod.of("2026-03-02", "2026-03-05");

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final RentalService rentals = oneBranch(
            List.of(new Car("KA-01", CarClass.ECONOMY), new Car("KA-03", CarClass.SUV)), new DailyRates(RATES), clock);

    @Test
    @DisplayName("a rental with no add-ons pays only for its class and its days")
    void noAddOns() {
        Receipt receipt = rentOnTime(rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5));

        assertEquals(List.of(new ChargeLine("ECONOMY rental", 12_000)), receipt.lines());
        assertEquals(12_000, receipt.totalCents());
    }

    @Test
    @DisplayName("insurance adds $15.00 for each day reserved")
    void insurance() {
        Receipt receipt = rentOnTime(rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5, Set.of(AddOn.INSURANCE)));

        assertEquals(List.of(new ChargeLine("SUV rental", 27_000), new ChargeLine("Insurance", 4_500)), receipt.lines());
        assertEquals(31_500, receipt.totalCents());
    }

    @Test
    @DisplayName("add-ons appear in AddOn order, each priced its own way")
    void addOnsInOrder() {
        Receipt receipt = rentOnTime(rentals.reserve(
                "Asha", CITY, CarClass.SUV, MARCH_2_TO_5, Set.of(AddOn.CHILD_SEAT, AddOn.GPS, AddOn.INSURANCE)));

        assertEquals(List.of(
                new ChargeLine("SUV rental", 27_000),
                new ChargeLine("Insurance", 4_500),
                new ChargeLine("GPS", 1_500),
                new ChargeLine("Child seat", 2_000)), receipt.lines());
        assertEquals(35_000, receipt.totalCents());
    }

    @Test
    @DisplayName("a car returned two days late pays for the late days plus half")
    void lateReturn() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.ECONOMY, MARCH_2_TO_5);
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(5));

        Receipt receipt = rentals.returnCar(reservation.id());

        assertEquals(List.of(new ChargeLine("ECONOMY rental", 12_000), new ChargeLine("Late return", 12_000)), receipt.lines());
    }

    @Test
    @DisplayName("a car returned on the day it is due pays no late fee")
    void dueDayIsOnTime() {
        Receipt receipt = rentOnTime(rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5));

        assertEquals(27_000, receipt.totalCents());
    }

    @Test
    @DisplayName("the late fee comes after the add-ons on the receipt")
    void lateFeeLast() {
        Reservation reservation = rentals.reserve("Asha", CITY, CarClass.SUV, MARCH_2_TO_5, Set.of(AddOn.INSURANCE));
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(4));

        Receipt receipt = rentals.returnCar(reservation.id());

        assertEquals(List.of(
                new ChargeLine("SUV rental", 27_000),
                new ChargeLine("Insurance", 4_500),
                new ChargeLine("Late return", 13_500)), receipt.lines());
    }

    /** Picks the car up today and brings it back on the day it is due. */
    private Receipt rentOnTime(Reservation reservation) {
        rentals.pickUp(reservation.id());
        clock.advance(Duration.ofDays(reservation.period().days()));
        return rentals.returnCar(reservation.id());
    }

    /** Part 3 gives every car a branch, so these earlier tests run at one branch. */
    private static RentalService oneBranch(List<Car> cars, PricingStrategy pricing, Clock clock) {
        return new RentalService(Map.of(CITY, cars), pricing, clock);
    }
}
