package dailygrind.machines;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Coffee machines at the counters")
class MachineTest {
    @Test
    @DisplayName("the shop machine brews every size")
    void shopBrewsEverySize() {
        assertEquals("large coffee", new CoffeeMachine().brew(Size.LARGE));
        assertEquals(List.of(Size.SMALL, Size.MEDIUM, Size.LARGE), new MenuBoard(new CoffeeMachine()).sizes());
    }

    @Test
    @DisplayName("the pop-up menu leaves out large")
    void popUpMenu() {
        assertEquals(List.of(Size.SMALL, Size.MEDIUM), new MenuBoard(new CompactMachine()).sizes());
    }

    @Test
    @DisplayName("the pop-up station turns away a large order")
    void popUpTurnsAwayLarge() {
        assertEquals("sorry, no large cups here", new OrderStation(new CompactMachine()).serve(Size.LARGE));
    }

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
}
