package dailygrind.bar;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Barista")
class BaristaTest {
    @Test
    @DisplayName("makes a latte with a numbered shot")
    void makesLatte() {
        assertEquals("Ana made a latte with shot 1", new Barista("Ana").makeLatte());
    }

    @Test
    @DisplayName("counts every shot pulled")
    void countsShots() {
        Barista ana = new Barista("Ana");
        ana.makeLatte();
        ana.makeLatte();
        assertEquals(2, ana.shotsPulled());
    }
}
