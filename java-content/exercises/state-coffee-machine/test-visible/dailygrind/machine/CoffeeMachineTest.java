package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CoffeeMachine")
class CoffeeMachineTest {
    private static final int TWO_CUPS_ML = 2 * WaterTank.CUP_ML;

    @Test
    @DisplayName("a new machine is idle with a full tank")
    void startsIdle() {
        CoffeeMachine machine = machine();
        assertEquals("idle", machine.status());
        assertEquals(TWO_CUPS_ML, machine.waterMl());
    }

    @Test
    @DisplayName("pressing brew on an idle machine starts brewing and uses one cup of water")
    void brewStarts() {
        CoffeeMachine machine = machine();
        machine.pressBrew();
        assertEquals("brewing", machine.status());
        assertEquals(WaterTank.CUP_ML, machine.waterMl());
    }

    @Test
    @DisplayName("finishing a cup leaves the machine idle when there is water for another")
    void finishWithWaterLeft() {
        CoffeeMachine machine = machine();
        machine.pressBrew();
        machine.finishBrew();
        assertEquals("idle", machine.status());
    }

    @Test
    @DisplayName("finishing the last cup leaves the machine out of water")
    void finishLastCup() {
        CoffeeMachine machine = machine();
        brewCup(machine);
        brewCup(machine);
        assertEquals("out of water", machine.status());
    }

    @Test
    @DisplayName("pressing brew while a cup is brewing is rejected")
    void brewWhileBrewing() {
        CoffeeMachine machine = machine();
        machine.pressBrew();
        assertThrows(IllegalStateException.class, machine::pressBrew);
    }

    private static CoffeeMachine machine() {
        return new CoffeeMachine(new WaterTank(TWO_CUPS_ML));
    }

    private static void brewCup(CoffeeMachine machine) {
        machine.pressBrew();
        machine.finishBrew();
    }
}
