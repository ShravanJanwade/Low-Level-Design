package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Boiler readings")
class MachineTest {
    private static BoilerThermometer probeReading(int tenthsOfFahrenheit) {
        return new FahrenheitProbeAdapter(new FahrenheitProbe(tenthsOfFahrenheit));
    }

    @Test
    @DisplayName("199.4 F on the probe shows as 93 C on the screen")
    void display() {
        assertEquals("Boiler: 93 C", new MachineDisplay(probeReading(1994)).text());
    }

    @Test
    @DisplayName("the boiler is ready to brew at 93 C")
    void ready() {
        assertTrue(new BrewController(probeReading(1994)).isReadyToBrew());
    }

    @Test
    @DisplayName("the boiler is still heating at 60 C")
    void heating() {
        assertFalse(new BrewController(probeReading(1400)).isReadyToBrew());
    }

    @Test
    @DisplayName("an unplugged probe is reported, not read as a temperature")
    void unplugged() {
        BoilerThermometer unplugged = probeReading(FahrenheitProbe.DISCONNECTED);

        assertThrows(IllegalStateException.class, unplugged::celsius);
    }
}
