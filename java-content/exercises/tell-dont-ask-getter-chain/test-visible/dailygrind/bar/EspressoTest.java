package dailygrind.bar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pulling shots")
class EspressoTest {
    @Test
    @DisplayName("pullShot uses 18 grams of beans")
    void pullShotUsesBeans() {
        EspressoMachine machine = new EspressoMachine(100);
        machine.pullShot();
        assertEquals(82, machine.beanGramsLeft());
    }

    @Test
    @DisplayName("pullShot counts the shot")
    void pullShotCounts() {
        EspressoMachine machine = new EspressoMachine(100);
        machine.pullShot();
        assertEquals(1, machine.shotsPulled());
    }

    @Test
    @DisplayName("a machine short of beans refuses the shot and changes nothing")
    void shortOfBeans() {
        EspressoMachine machine = new EspressoMachine(10);
        assertThrows(IllegalStateException.class, machine::pullShot);
        assertEquals(10, machine.beanGramsLeft());
        assertEquals(0, machine.shotsPulled());
    }

    @Test
    @DisplayName("a doppio pulls two shots")
    void doppioPullsTwoShots() {
        EspressoMachine machine = new EspressoMachine(100);
        new Barista().makeDoppio(machine);
        assertEquals(2, machine.shotsPulled());
        assertEquals(64, machine.beanGramsLeft());
    }
}
