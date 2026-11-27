package dailygrind.machines;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The bike cart's travel machine")
class TravelMachineTest {
    @Test
    @DisplayName("the bike cart menu offers small only")
    void cartMenu() {
        assertEquals(List.of(Size.SMALL), new MenuBoard(new TravelMachine()).sizes());
    }

    @Test
    @DisplayName("the bike cart station turns away a medium order")
    void cartTurnsAwayMedium() {
        assertEquals("sorry, no medium cups here", new OrderStation(new TravelMachine()).serve(Size.MEDIUM));
    }

    @Test
    @DisplayName("the travel machine brews a small coffee")
    void brewsSmall() {
        assertEquals("small coffee", new TravelMachine().brew(Size.SMALL));
    }
}
