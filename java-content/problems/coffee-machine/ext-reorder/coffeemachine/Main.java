package coffeemachine;

import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;

import java.util.Map;
import coffeemachine.alert.AlertPanel;
import coffeemachine.alert.ReorderService;
import coffeemachine.model.Cup;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

/** The extension: a reorder service is one more listener, and the machine is exactly as it was. */
public final class Main {

    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.refill(COFFEE, 200);
        machine.refill(WATER, 500);
        machine.refill(MILK, 600);
        machine.setLowStockThreshold(MILK, 300);
        machine.setLowStockThreshold(COFFEE, 150);

        AlertPanel panel = new AlertPanel();
        machine.addStockListener(panel);
        machine.addStockListener(new ReorderService(
                (ingredient, amount) -> System.out.println("  Ordered " + amount + " " + ingredient.unit() + " of " + ingredient),
                Map.of(MILK, 1000, COFFEE, 500)));

        for (int i = 0; i < 3; i++) {
            Cup cup = machine.brew("Latte");
            System.out.println("Brewed " + cup.name());
        }
        panel.messages().forEach(line -> System.out.println("Panel: " + line));
    }
}
