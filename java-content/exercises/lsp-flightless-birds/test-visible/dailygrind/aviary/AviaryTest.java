package dailygrind.aviary;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The aviary")
class AviaryTest {
    @Test
    @DisplayName("a sparrow flies a lap")
    void sparrowFlies() {
        assertEquals("Pip flies a lap", new Sparrow("Pip").fly());
    }

    @Test
    @DisplayName("a penguin swims a lap")
    void penguinSwims() {
        assertEquals("Pingu swims a lap", new Penguin("Pingu").swim());
    }

    @Test
    @DisplayName("the morning round exercises every bird, penguins included")
    void morningRound() {
        List<String> laps = new Keeper().morningExercise(List.of(new Sparrow("Pip"), new Penguin("Pingu")));
        assertEquals(List.of("Pip flies a lap", "Pingu swims a lap"), laps);
    }

    @Test
    @DisplayName("the air show flies every bird it is given")
    void airShow() {
        List<String> acts = new AirShow().perform(List.of(new Sparrow("Pip"), new Parrot("Kiwi")));
        assertEquals(List.of("Pip flies a lap", "Kiwi flies a lap"), acts);
    }
}
