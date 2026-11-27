package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KelvinProbeAdapter")
class KelvinProbeAdapterTest {
    @Test
    @DisplayName("366.15 K on the second machine's probe reads as 93 C")
    void converts() {
        assertEquals(93, new KelvinProbeAdapter(new KelvinProbe(366.15)).celsius());
    }

    @Test
    @DisplayName("the screen and the brew controller work with it unchanged")
    void clientsUnchanged() {
        BoilerThermometer thermometer = new KelvinProbeAdapter(new KelvinProbe(366.15));

        assertEquals("Boiler: 93 C", new MachineDisplay(thermometer).text());
        assertTrue(new BrewController(thermometer).isReadyToBrew());
    }

    @Test
    @DisplayName("an unplugged probe is reported, not read as a temperature")
    void unplugged() {
        BoilerThermometer unplugged = new KelvinProbeAdapter(new KelvinProbe(Double.NaN));

        assertThrows(IllegalStateException.class, unplugged::celsius);
    }
}
