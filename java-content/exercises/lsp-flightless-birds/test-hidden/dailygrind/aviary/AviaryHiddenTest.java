package dailygrind.aviary;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The aviary, hidden cases")
class AviaryHiddenTest {
    @Test
    @DisplayName("two penguins swim their laps in order")
    void twoPenguins() {
        List<String> laps = new Keeper().morningExercise(List.of(new Penguin("Pingu"), new Penguin("Pongo")));
        assertEquals(List.of("Pingu swims a lap", "Pongo swims a lap"), laps);
    }

    @Test
    @DisplayName("a parrot's morning exercise is a flying lap")
    void parrotFlies() {
        assertEquals(List.of("Kiwi flies a lap"), new Keeper().morningExercise(List.of(new Parrot("Kiwi"))));
    }

    @Test
    @DisplayName("an empty aviary has no laps")
    void emptyAviary() {
        assertEquals(List.of(), new Keeper().morningExercise(List.of()));
    }

    @Test
    @DisplayName("the morning round never throws, whatever the mix of birds")
    void neverThrows() {
        List<Bird> mixed = List.of(new Penguin("Pingu"), new Sparrow("Pip"), new Parrot("Kiwi"), new Penguin("Pongo"));
        List<String> laps = assertDoesNotThrow(() -> new Keeper().morningExercise(mixed));
        assertEquals(4, laps.size());
    }

    @Test
    @DisplayName("the air show keeps the order of its acts")
    void airShowOrder() {
        List<String> acts = new AirShow().perform(List.of(new Parrot("Kiwi"), new Sparrow("Pip")));
        assertEquals(List.of("Kiwi flies a lap", "Pip flies a lap"), acts);
    }
}
