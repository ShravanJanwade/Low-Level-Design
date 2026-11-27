package coffeemachine.alert;

import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

@DisplayName("Automatic reorders")
class ReorderServiceTest {
    private final List<String> orders = new ArrayList<>();
    private CoffeeMachine machine;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 300);
        machine.refill(MILK, 300);
        machine.setLowStockThreshold(MILK, 200);
    }

    @Test
    @DisplayName("a low-stock alert orders enough to bring the ingredient back to its par level")
    void ordersUpToPar() {
        machine.addStockListener(new ReorderService((ingredient, amount) -> orders.add(amount + " of " + ingredient),
                Map.of(MILK, 1000)));

        machine.brew("Latte");

        assertEquals(List.of("850 of MILK"), orders);
    }

    @Test
    @DisplayName("an ingredient with no par level is not ordered")
    void noParLevel() {
        machine.addStockListener(new ReorderService((ingredient, amount) -> orders.add(amount + " of " + ingredient),
                Map.of(COFFEE, 500)));

        machine.brew("Latte");

        assertTrue(orders.isEmpty(), orders.toString());
    }

    @Test
    @DisplayName("the panel and the reorder service hear the same alert")
    void bothListen() {
        AlertPanel panel = new AlertPanel();
        machine.addStockListener(panel);
        machine.addStockListener(new ReorderService((ingredient, amount) -> orders.add(amount + " of " + ingredient),
                Map.of(MILK, 1000)));

        machine.brew("Latte");

        assertEquals(List.of("Low on MILK: 150 ml left, alert below 200 ml"), panel.messages());
        assertEquals(List.of("850 of MILK"), orders);
    }

    @Test
    @DisplayName("a par level must be at least 1")
    void badParLevel() {
        assertThrows(IllegalArgumentException.class, () -> new ReorderService((ingredient, amount) -> { }, Map.of(MILK, 0)));
    }
}
