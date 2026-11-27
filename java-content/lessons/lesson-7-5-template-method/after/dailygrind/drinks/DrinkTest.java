package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drinks")
class DrinkTest {
    @Test
    @DisplayName("an americano is pulled with hot water, poured, then called")
    void americano() {
        assertEquals(
                List.of("grind beans", "pull a shot, add hot water", "pour into a cup", "call Ben"),
                new Americano().make("Ben"));
    }

    @Test
    @DisplayName("a latte gets steamed milk before it is poured")
    void latte() {
        assertEquals(
                List.of("grind beans", "pull a double shot", "steam milk", "pour into a cup", "call Ana"),
                new Latte().make("Ana"));
    }

    @Test
    @DisplayName("a mocha is topped with whipped cream after it is poured")
    void mocha() {
        assertEquals(
                List.of(
                        "grind beans",
                        "pull a double shot with chocolate",
                        "steam milk",
                        "pour into a cup",
                        "top with whipped cream",
                        "call Cai"),
                new Mocha().make("Cai"));
    }
}
