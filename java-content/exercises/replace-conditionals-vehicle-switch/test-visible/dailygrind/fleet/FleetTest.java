package dailygrind.fleet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Planning delivery runs")
class FleetTest {
    private final Dispatcher dispatcher = new Dispatcher();
    private final CostReport report = new CostReport();

    @Test
    @DisplayName("a bike carries up to 4 cups")
    void bikeCapacity() {
        Vehicle bike = Vehicles.bike();
        assertTrue(dispatcher.canCarry(bike, 4));
        assertFalse(dispatcher.canCarry(bike, 5));
    }

    @Test
    @DisplayName("a van carries 20 cups for each rack")
    void vanCapacity() {
        Vehicle van = Vehicles.van(2);
        assertTrue(dispatcher.canCarry(van, 40));
        assertFalse(dispatcher.canCarry(van, 41));
    }

    @Test
    @DisplayName("a scooter covers 3 km in 6 minutes")
    void scooterMinutes() {
        assertEquals(6, dispatcher.minutesFor(Vehicles.scooter(), 3));
    }

    @Test
    @DisplayName("a van needs 5 extra minutes to park")
    void vanMinutes() {
        assertEquals(14, dispatcher.minutesFor(Vehicles.van(1), 3));
    }

    @Test
    @DisplayName("a van run costs 25 cents per km")
    void vanCost() {
        assertEquals(100, report.costCents(Vehicles.van(1), 4));
    }

    @Test
    @DisplayName("an unknown code in the fleet list is rejected when the vehicle is built")
    void unknownCode() {
        assertThrows(IllegalArgumentException.class, () -> Vehicles.fromCode("TRUCK", 0));
    }
}
