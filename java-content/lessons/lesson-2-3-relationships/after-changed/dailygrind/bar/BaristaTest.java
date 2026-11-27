package dailygrind.bar;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Barista")
class BaristaTest {
    @Test
    @DisplayName("makes a latte with a shot from the machine it is given")
    void makesLatte() {
        assertEquals("Ana made a latte with shot 1", new Barista("Ana").makeLatte(new EspressoMachine()));
    }

    @Test
    @DisplayName("the machine counts every shot pulled")
    void machineCountsShots() {
        EspressoMachine machine = new EspressoMachine();
        Barista ana = new Barista("Ana");
        ana.makeLatte(machine);
        ana.makeLatte(machine);
        assertEquals(2, machine.shotsPulled());
    }
}
