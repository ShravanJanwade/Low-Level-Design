package coffeemachine;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.CHOCOLATE;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.OAT_MILK;
import static coffeemachine.model.Ingredient.WATER;

import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.ExtraShot;
import coffeemachine.addon.OatMilk;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;
import coffeemachine.model.Recipe;
import coffeemachine.service.CoffeeMachine;

/** Runs parts 1 and 2: a plain espresso, then drinks with priced add-ons stacked on top. */
public final class Main {

    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Espresso").priceCents(250).add(COFFEE, 18).add(WATER, 30).build());
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.addRecipe(Recipe.builder("Mocha").priceCents(400)
                .add(COFFEE, 18).add(WATER, 30).add(MILK, 120).add(CHOCOLATE, 20).build());
        machine.refill(COFFEE, 200);
        machine.refill(WATER, 500);
        machine.refill(MILK, 600);
        machine.refill(OAT_MILK, 300);
        machine.refill(CHOCOLATE, 100);
        machine.refill(CARAMEL, 100);
        System.out.println("Menu: " + machine.menu());

        brew(machine, machine.drinkFor("Espresso"));
        brew(machine, new CaramelSyrup(new ExtraShot(machine.drinkFor("Latte"))));
        brew(machine, new OatMilk(machine.drinkFor("Mocha")));
        brew(machine, new ExtraShot(new ExtraShot(machine.drinkFor("Espresso"))));
        try {
            new OatMilk(machine.drinkFor("Espresso"));
        } catch (IllegalArgumentException refused) {
            System.out.println("No oat milk here: " + refused.getMessage());
        }
        System.out.println("Left: " + stock(machine, COFFEE) + ", " + stock(machine, MILK) + ", "
                + stock(machine, OAT_MILK) + ", " + stock(machine, CARAMEL));
    }

    private static void brew(CoffeeMachine machine, Drink drink) {
        try {
            Cup cup = machine.brew(drink);
            System.out.println("Brewed " + cup.name() + " for " + dollars(cup.priceCents()));
        } catch (NotEnoughIngredientsException refused) {
            System.out.println("Cannot brew " + drink.name() + ". " + refused.getMessage());
        }
    }

    private static String stock(CoffeeMachine machine, Ingredient ingredient) {
        return machine.stockOf(ingredient) + " " + ingredient.unit() + " of " + ingredient;
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
