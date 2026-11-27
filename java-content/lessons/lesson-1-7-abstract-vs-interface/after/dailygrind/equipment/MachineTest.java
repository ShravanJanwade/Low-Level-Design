package dailygrind.equipment;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Machines")
class MachineTest {
    @Test
    @DisplayName("the espresso machine heats water before it brews")
    void espressoHeatsWaterFirst() {
        assertTrue(new EspressoMachine().brew("a shot").startsWith("Espresso machine heats water"));
    }

    @Test
    @DisplayName("the pour-over station counts the cups it brews")
    void pourOverCountsCups() {
        PourOverStation station = new PourOverStation();
        station.brew("a filter coffee");
        station.brew("a filter coffee");
        assertEquals(2, station.cupsBrewed());
    }

    @Test
    @DisplayName("the espresso machine counts the cups it brews")
    void espressoCountsCups() {
        EspressoMachine espresso = new EspressoMachine();
        espresso.brew("a shot");
        assertEquals(1, espresso.cupsBrewed());
    }
}
