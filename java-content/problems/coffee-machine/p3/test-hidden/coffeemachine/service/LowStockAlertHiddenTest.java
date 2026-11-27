package coffeemachine.service;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.addon.CaramelSyrup;
import coffeemachine.alert.AlertPanel;
import coffeemachine.alert.LowStockAlert;
import coffeemachine.alert.StockListener;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.model.Recipe;

@DisplayName("Low-stock alerts, part 3, hidden cases")
class LowStockAlertHiddenTest {
    private CoffeeMachine machine;
    private AlertPanel panel;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        panel = new AlertPanel();
        machine.addStockListener(panel);
    }

    @Test
    @DisplayName("ingredients without a threshold never alert")
    void noThreshold() {
        machine.refill(COFFEE, 18);
        machine.refill(WATER, 30);
        machine.refill(MILK, 150);

        machine.brew("Latte");

        assertTrue(panel.messages().isEmpty(), panel.messages().toString());
    }

    @Test
    @DisplayName("a refused brew sends no alert")
    void refusedBrew() {
        machine.setLowStockThreshold(COFFEE, 30);
        machine.refill(COFFEE, 40);
        machine.refill(WATER, 30);

        assertThrows(NotEnoughIngredientsException.class, () -> machine.brew("Latte"));

        assertTrue(panel.messages().isEmpty(), panel.messages().toString());
        assertEquals(40, machine.stockOf(COFFEE));
    }

    @Test
    @DisplayName("the alert carries the ingredient, what is left and the threshold")
    void alertFields() {
        List<LowStockAlert> heard = new ArrayList<>();
        machine.addStockListener(heard::add);
        machine.setLowStockThreshold(MILK, 200);
        stockUp(300);

        machine.brew("Latte");

        assertEquals(List.of(new LowStockAlert(MILK, 150, 200)), heard);
    }

    @Test
    @DisplayName("a listener hears the alert after the stock is taken")
    void stockAlreadyTaken() {
        List<Integer> milkSeen = new ArrayList<>();
        machine.addStockListener(alert -> milkSeen.add(machine.stockOf(MILK)));
        machine.setLowStockThreshold(MILK, 200);
        stockUp(300);

        machine.brew("Latte");

        assertEquals(List.of(150), milkSeen);
    }

    @Test
    @DisplayName("one brew can cross two thresholds, and each one alerts")
    void twoCrossings() {
        machine.setLowStockThreshold(COFFEE, 30);
        machine.setLowStockThreshold(MILK, 200);
        machine.refill(COFFEE, 40);
        machine.refill(WATER, 100);
        machine.refill(MILK, 300);

        machine.brew("Latte");

        assertEquals(Set.of("Low on COFFEE: 22 g left, alert below 30 g", "Low on MILK: 150 ml left, alert below 200 ml"),
                Set.copyOf(panel.messages()));
        assertEquals(2, panel.messages().size());
    }

    @Test
    @DisplayName("an add-on's ingredients count toward the alert")
    void addOnCrossing() {
        machine.setLowStockThreshold(CARAMEL, 20);
        stockUp(300);
        machine.refill(CARAMEL, 30);

        machine.brew(new CaramelSyrup(machine.drinkFor("Latte")));

        assertEquals(List.of("Low on CARAMEL: 15 ml left, alert below 20 ml"), panel.messages());
    }

    @Test
    @DisplayName("a listener that removes itself during an alert does not stop the others hearing it")
    void listenerLeavesDuringAlert() {
        List<LowStockAlert> heardOnce = new ArrayList<>();
        StockListener once = new StockListener() {
            @Override
            public void onLowStock(LowStockAlert alert) {
                heardOnce.add(alert);
                machine.removeStockListener(this);
            }
        };
        machine.removeStockListener(panel);
        machine.addStockListener(once);
        machine.addStockListener(panel);
        machine.setLowStockThreshold(MILK, 400);
        stockUp(500);
        machine.brew("Latte");
        machine.refill(MILK, 100);

        machine.brew("Latte");

        assertEquals(1, heardOnce.size());
        assertEquals(2, panel.messages().size());
    }

    @Test
    @DisplayName("a new threshold replaces the old one")
    void thresholdReplaced() {
        machine.setLowStockThreshold(MILK, 100);
        machine.setLowStockThreshold(MILK, 200);
        stockUp(300);

        machine.brew("Latte");

        assertEquals(List.of("Low on MILK: 150 ml left, alert below 200 ml"), panel.messages());
    }

    @Test
    @DisplayName("a threshold must be at least 1, and a listener cannot be null")
    void badArguments() {
        assertThrows(IllegalArgumentException.class, () -> machine.setLowStockThreshold(MILK, 0));
        assertThrows(IllegalArgumentException.class, () -> machine.setLowStockThreshold(MILK, -5));
        assertThrows(NullPointerException.class, () -> machine.addStockListener(null));
    }

    @Test
    @DisplayName("nobody can change the panel's lines from outside")
    void readOnlyPanel() {
        machine.setLowStockThreshold(MILK, 200);
        stockUp(300);
        machine.brew("Latte");

        assertThrows(UnsupportedOperationException.class, () -> panel.messages().clear());
        assertEquals(1, panel.messages().size());
    }

    private void stockUp(int milk) {
        machine.refill(COFFEE, 200);
        machine.refill(WATER, 300);
        machine.refill(MILK, milk);
    }
}
