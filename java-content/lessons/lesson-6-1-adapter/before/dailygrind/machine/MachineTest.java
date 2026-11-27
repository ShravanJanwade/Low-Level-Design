package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Boiler readings")
class MachineTest {
    @Test
    @DisplayName("199.4 F on the probe shows as 93 C on the screen")
    void display() {
        assertEquals("Boiler: 93 C", new MachineDisplay(new FahrenheitProbe(1994)).text());
    }

    @Test
    @DisplayName("the boiler is ready to brew at 93 C")
    void ready() {
        assertTrue(new BrewController(new FahrenheitProbe(1994)).isReadyToBrew());
    }

    @Test
    @DisplayName("the boiler is still heating at 60 C")
    void heating() {
        assertFalse(new BrewController(new FahrenheitProbe(1400)).isReadyToBrew());
    }
}
