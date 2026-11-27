package coffeemachine;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.CHOCOLATE;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;

import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.ExtraShot;
import coffeemachine.alert.AlertPanel;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

/** Runs all three parts: recipes, add-ons, and an alert each time a brew takes an ingredient below its threshold. */
public final class Main {

    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Espresso").priceCents(250).add(COFFEE, 18).add(WATER, 30).build());
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.addRecipe(Recipe.builder("Mocha").priceCents(400)
                .add(COFFEE, 18).add(WATER, 30).add(MILK, 120).add(CHOCOLATE, 20).build());
        machine.refill(COFFEE, 120);
        machine.refill(WATER, 500);
        machine.refill(MILK, 600);
        machine.refill(CHOCOLATE, 100);
        machine.refill(CARAMEL, 100);

        AlertPanel panel = new AlertPanel();
        machine.addStockListener(panel);
        machine.setLowStockThreshold(MILK, 300);
        machine.setLowStockThreshold(COFFEE, 50);
        System.out.println("Menu: " + machine.menu());
        System.out.println("Alerts below 300 ml of MILK and 50 g of COFFEE");

        brew(machine, panel, machine.drinkFor("Latte"));
        brew(machine, panel, new CaramelSyrup(machine.drinkFor("Latte")));
        brew(machine, panel, machine.drinkFor("Mocha"));
        brew(machine, panel, new ExtraShot(machine.drinkFor("Latte")));
        machine.refill(MILK, 500);
        System.out.println("Refilled 500 ml of MILK");
        brew(machine, panel, machine.drinkFor("Latte"));
        brew(machine, panel, machine.drinkFor("Latte"));
        brew(machine, panel, machine.drinkFor("Espresso"));
        System.out.println("Left: " + stock(machine, COFFEE) + ", " + stock(machine, MILK));
    }

    /** Brews one drink, then prints any alert lines that brew added to the panel. */
    private static void brew(CoffeeMachine machine, AlertPanel panel, Drink drink) {
        int seen = panel.messages().size();
        try {
            Cup cup = machine.brew(drink);
            System.out.println("Brewed " + cup.name() + " for " + dollars(cup.priceCents()));
        } catch (NotEnoughIngredientsException refused) {
            System.out.println("Cannot brew " + drink.name() + ". " + refused.getMessage());
        }
        panel.messages().stream().skip(seen).forEach(line -> System.out.println("  Alert: " + line));
    }

    private static String stock(CoffeeMachine machine, Ingredient ingredient) {
        return machine.stockOf(ingredient) + " " + ingredient.unit() + " of " + ingredient;
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
