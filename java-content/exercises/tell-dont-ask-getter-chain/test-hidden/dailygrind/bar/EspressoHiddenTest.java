package dailygrind.bar;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Pulling shots, hidden cases")
class EspressoHiddenTest {
    @Test
    @DisplayName("exactly 18 grams is enough for one last shot")
    void exactlyEnough() {
        EspressoMachine machine = new EspressoMachine(18);
        machine.pullShot();
        assertEquals(0, machine.beanGramsLeft());
    }

    @Test
    @DisplayName("an espresso pulls one shot")
    void espressoPullsOneShot() {
        EspressoMachine machine = new EspressoMachine(50);
        new Barista().makeEspresso(machine);
        assertEquals(1, machine.shotsPulled());
        assertEquals(32, machine.beanGramsLeft());
    }

    @Test
    @DisplayName("a refused espresso is not counted")
    void refusedShotNotCounted() {
        EspressoMachine machine = new EspressoMachine(17);
        assertThrows(IllegalStateException.class, () -> new Barista().makeEspresso(machine));
        assertEquals(0, machine.shotsPulled());
        assertEquals(17, machine.beanGramsLeft());
    }

    @Test
    @DisplayName("two machines keep their own beans and counts")
    void machinesAreSeparate() {
        EspressoMachine front = new EspressoMachine(100);
        EspressoMachine back = new EspressoMachine(100);
        front.pullShot();
        assertEquals(100, back.beanGramsLeft());
        assertEquals(0, back.shotsPulled());
    }

    @Test
    @DisplayName("five shots use 90 grams")
    void fiveShots() {
        EspressoMachine machine = new EspressoMachine(100);
        for (int shot = 0; shot < 5; shot++) {
            machine.pullShot();
        }
        assertEquals(10, machine.beanGramsLeft());
        assertEquals(5, machine.shotsPulled());
    }
}
