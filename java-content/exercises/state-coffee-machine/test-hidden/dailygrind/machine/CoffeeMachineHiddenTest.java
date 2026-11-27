package dailygrind.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CoffeeMachine, hidden cases")
class CoffeeMachineHiddenTest {
    private static final int TANK_ML = 600;

    @Test
    @DisplayName("pressing brew when out of water is rejected and uses no water")
    void brewWhenOutOfWater() {
        CoffeeMachine machine = drained();
        assertThrows(IllegalStateException.class, machine::pressBrew);
        assertEquals(TANK_ML - 2 * WaterTank.CUP_ML, machine.waterMl());
    }

    @Test
    @DisplayName("refilling an empty machine makes it idle with a full tank")
    void refillWhenOutOfWater() {
        CoffeeMachine machine = drained();
        machine.refill();
        assertEquals("idle", machine.status());
        assertEquals(TANK_ML, machine.waterMl());
    }

    @Test
    @DisplayName("refilling while a cup is brewing is rejected")
    void refillWhileBrewing() {
        CoffeeMachine machine = new CoffeeMachine(new WaterTank(TANK_ML));
        machine.pressBrew();
        assertThrows(IllegalStateException.class, machine::refill);
    }

    @Test
    @DisplayName("finishing a brew when nothing is brewing is rejected")
    void finishWhenIdle() {
        CoffeeMachine machine = new CoffeeMachine(new WaterTank(TANK_ML));
        assertThrows(IllegalStateException.class, machine::finishBrew);
    }

    @Test
    @DisplayName("refilling an idle machine tops up the tank and stays idle")
    void refillWhenIdle() {
        CoffeeMachine machine = new CoffeeMachine(new WaterTank(TANK_ML));
        machine.pressBrew();
        machine.finishBrew();
        machine.refill();
        assertEquals("idle", machine.status());
        assertEquals(TANK_ML, machine.waterMl());
    }

    /** Two cups from a 600 ml tank leave 100 ml: too little for a third cup. */
    private static CoffeeMachine drained() {
        CoffeeMachine machine = new CoffeeMachine(new WaterTank(TANK_ML));
        for (int cup = 0; cup < 2; cup++) {
            machine.pressBrew();
            machine.finishBrew();
        }
        return machine;
    }
}
