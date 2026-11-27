package dailygrind.drinks;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Drinks")
class DrinkTest {
    @Test
    @DisplayName("an americano is pulled with hot water, poured, labeled, then called")
    void americano() {
        assertEquals(
                List.of(
                        "grind beans",
                        "pull a shot, add hot water",
                        "pour into a cup",
                        "label the cup for Ben",
                        "call Ben"),
                new Americano().make("Ben"));
    }

    @Test
    @DisplayName("a latte gets steamed milk before it is poured and labeled")
    void latte() {
        assertEquals(
                List.of(
                        "grind beans",
                        "pull a double shot",
                        "steam milk",
                        "pour into a cup",
                        "label the cup for Ana",
                        "call Ana"),
                new Latte().make("Ana"));
    }

    @Test
    @DisplayName("a mocha is labeled before it is topped with whipped cream")
    void mocha() {
        assertEquals(
                List.of(
                        "grind beans",
                        "pull a double shot with chocolate",
                        "steam milk",
                        "pour into a cup",
                        "label the cup for Cai",
                        "top with whipped cream",
                        "call Cai"),
                new Mocha().make("Cai"));
    }
}
