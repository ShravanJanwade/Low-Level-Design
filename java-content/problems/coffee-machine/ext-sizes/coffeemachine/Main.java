package coffeemachine;

import static coffeemachine.model.Ingredient.CARAMEL;
import static coffeemachine.model.Ingredient.COFFEE;
import static coffeemachine.model.Ingredient.MILK;
import static coffeemachine.model.Ingredient.OAT_MILK;
import static coffeemachine.model.Ingredient.WATER;

import coffeemachine.addon.CaramelSyrup;
import coffeemachine.addon.OatMilk;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Recipe;
import coffeemachine.model.Size;
import coffeemachine.service.CoffeeMachine;

/** The extension: a size is chosen once, on the plain drink, and the add-ons wrap it as before. */
public final class Main {

    public static void main(String[] args) {
        CoffeeMachine machine = new CoffeeMachine();
        machine.addRecipe(Recipe.builder("Latte").priceCents(350).add(COFFEE, 18).add(WATER, 30).add(MILK, 150).build());
        machine.refill(COFFEE, 100);
        machine.refill(WATER, 200);
        machine.refill(MILK, 500);
        machine.refill(OAT_MILK, 300);
        machine.refill(CARAMEL, 50);

        brew(machine, machine.drinkFor("Latte"));
        brew(machine, machine.drinkFor("Latte", Size.LARGE));
        brew(machine, new CaramelSyrup(new OatMilk(machine.drinkFor("Latte", Size.LARGE))));
        System.out.println("Left: " + machine.stockOf(MILK) + " ml of MILK, " + machine.stockOf(OAT_MILK) + " ml of OAT_MILK");
    }

    private static void brew(CoffeeMachine machine, Drink drink) {
        Cup cup = machine.brew(drink);
        System.out.println("Brewed " + cup.name() + " for " + String.format("$%d.%02d", cup.priceCents() / 100, cup.priceCents() % 100));
    }
}
