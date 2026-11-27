package coffeemachine.service;

import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import coffeemachine.alert.AlertPanel;
import coffeemachine.model.Recipe;

@DisplayName("Low-stock alerts, part 3")
class LowStockAlertTest {
    private CoffeeMachine machine;
    private AlertPanel panel;

    @BeforeEach
    void setUp() {
        machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.refill(COFFEE, 500);
        machine.refill(WATER, 500);
        panel = new AlertPanel();
        machine.addStockListener(panel);
    }

    @Test
    @DisplayName("a brew that takes an ingredient below its threshold tells the listener")
    void alertBelowThreshold() {
        machine.setLowStockThreshold(MILK, 200);
        machine.refill(MILK, 300);

        machine.brew("Latte");

        assertEquals(List.of("Low on MILK: 150 ml left, alert below 200 ml"), panel.messages());
    }

    @Test
    @DisplayName("a brew that leaves the stock exactly at the threshold sends no alert")
    void atThresholdIsFine() {
        machine.setLowStockThreshold(MILK, 150);
        machine.refill(MILK, 300);

        machine.brew("Latte");

        assertTrue(panel.messages().isEmpty(), panel.messages().toString());
    }

    @Test
    @DisplayName("the alert comes once per crossing, not on every brew while the stock is low")
    void oncePerCrossing() {
        machine.setLowStockThreshold(MILK, 400);
        machine.refill(MILK, 500);

        machine.brew("Latte");
        machine.brew("Latte");
        machine.brew("Latte");

        assertEquals(List.of("Low on MILK: 350 ml left, alert below 400 ml"), panel.messages());
    }

    @Test
    @DisplayName("a refill back to the threshold lets the next crossing alert again")
    void refillRearms() {
        machine.setLowStockThreshold(MILK, 200);
        machine.refill(MILK, 300);
        machine.brew("Latte");

        machine.refill(MILK, 200);
        machine.brew("Latte");
        machine.brew("Latte");

        assertEquals(List.of(
                "Low on MILK: 150 ml left, alert below 200 ml",
                "Low on MILK: 50 ml left, alert below 200 ml"), panel.messages());
    }

    @Test
    @DisplayName("every listener hears the alert")
    void everyListener() {
        AlertPanel backOffice = new AlertPanel();
        machine.addStockListener(backOffice);
        machine.setLowStockThreshold(MILK, 200);
        machine.refill(MILK, 300);

        machine.brew("Latte");

        assertEquals(1, panel.messages().size());
        assertEquals(1, backOffice.messages().size());
    }

    @Test
    @DisplayName("a removed listener hears nothing")
    void removedListener() {
        machine.removeStockListener(panel);
        machine.setLowStockThreshold(MILK, 200);
        machine.refill(MILK, 300);

        machine.brew("Latte");

        assertTrue(panel.messages().isEmpty(), panel.messages().toString());
    }
}
