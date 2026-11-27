package coffeemachine;

import static coffeemachine.model.Ingredient.CHOCOLATE;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.WATER;

import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.model.Cup;
import coffeemachine.model.Ingredient;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

/** Runs part 1: Daily Grind's machine learns three recipes, brews until the milk runs out, and is refilled. */
public final class Main {

    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Espresso").priceCents(250).add(COFFEE, 18).add(WATER, 30).build());
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.addRecipe(Recipe.builder("Mocha").priceCents(400)
                .add(COFFEE, 18).add(WATER, 30).add(MILK, 120).add(CHOCOLATE, 20).build());
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 500);
        machine.refill(MILK, 300);
        machine.refill(CHOCOLATE, 40);
        System.out.println("Menu: " + machine.menu());

        brew(machine, "Latte");
        brew(machine, "Latte");
        brew(machine, "Mocha");
        brew(machine, "Espresso");
        machine.refill(MILK, 500);
        System.out.println("Refilled 500 ml of MILK");
        brew(machine, "Mocha");
        System.out.println("Left: " + stock(machine, COFFEE) + ", " + stock(machine, WATER) + ", "
                + stock(machine, MILK) + ", " + stock(machine, CHOCOLATE));
    }

    private static void brew(CoffeeMachine machine, String name) {
        try {
            Cup cup = machine.brew(name);
            System.out.println("Brewed " + cup.name() + " for " + dollars(cup.priceCents()));
        } catch (NotEnoughIngredientsException refused) {
            System.out.println("Cannot brew " + name + ". " + refused.getMessage());
        }
    }

    private static String stock(CoffeeMachine machine, Ingredient ingredient) {
        return machine.stockOf(ingredient) + " " + ingredient.unit() + " of " + ingredient;
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
