package dailygrind.fleet;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Planning delivery runs, hidden cases")
class FleetHiddenTest {
    private final Dispatcher dispatcher = new Dispatcher();
    private final CostReport report = new CostReport();

    @Test
    @DisplayName("a bike run costs nothing")
    void bikeCost() {
        assertEquals(0, report.costCents(Vehicles.bike(), 10));
    }

    @Test
    @DisplayName("a scooter carries up to 8 cups")
    void scooterCapacity() {
        Vehicle scooter = Vehicles.scooter();
        assertTrue(dispatcher.canCarry(scooter, 8));
        assertFalse(dispatcher.canCarry(scooter, 9));
    }

    @Test
    @DisplayName("a bike covers 2 km in 8 minutes")
    void bikeMinutes() {
        assertEquals(8, dispatcher.minutesFor(Vehicles.bike(), 2));
    }

    @Test
    @DisplayName("a scooter run costs 6 cents per km")
    void scooterCost() {
        assertEquals(30, report.costCents(Vehicles.scooter(), 5));
    }

    @Test
    @DisplayName("the fleet list builds a van with the racks it names")
    void vanFromCode() {
        Vehicle van = Vehicles.fromCode("VAN", 3);
        assertTrue(dispatcher.canCarry(van, 60));
        assertFalse(dispatcher.canCarry(van, 61));
    }

    @Test
    @DisplayName("the fleet list builds bikes and scooters too")
    void bikeAndScooterFromCode() {
        assertEquals(4, dispatcher.minutesFor(Vehicles.fromCode("BIKE", 0), 1));
        assertEquals(2, dispatcher.minutesFor(Vehicles.fromCode("SCOOTER", 0), 1));
    }

    @Test
    @DisplayName("a van with no racks fitted carries nothing")
    void emptyVan() {
        assertFalse(dispatcher.canCarry(Vehicles.van(0), 1));
    }
}
