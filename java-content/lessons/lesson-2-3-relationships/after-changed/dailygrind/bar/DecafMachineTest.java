package dailygrind.bar;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A second machine for decaf")
class DecafMachineTest {
    @Test
    @DisplayName("each machine counts only its own shots")
    void eachMachineCountsItsOwnShots() {
        EspressoMachine house = new EspressoMachine();
        EspressoMachine decaf = new EspressoMachine();
        Barista ana = new Barista("Ana");
        ana.makeLatte(house);
        ana.makeLatte(house);
        ana.makeLatte(decaf);
        assertEquals(2, house.shotsPulled());
        assertEquals(1, decaf.shotsPulled());
    }
}
