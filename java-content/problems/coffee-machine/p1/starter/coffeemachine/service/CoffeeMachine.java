package coffeemachine.service;

import java.util.List;
import coffeemachine.model.Cup;
import coffeemachine.model.Ingredient;
import coffeemachine.model.Recipe;

/** Daily Grind's coffee machine: one front for recipes, stock and brewing. */
public final class CoffeeMachine {

    /** Teaches the machine a recipe. */
    public void addRecipe(Recipe recipe) {
        throw new UnsupportedOperationException("Part 1: remember the recipe; refuse a name that is taken");
    }

    /** The names of every recipe, in alphabetical order. */
    public List<String> menu() {
        throw new UnsupportedOperationException("Part 1: list the recipe names");
    }

    /** Adds stock of one ingredient. */
    public void refill(Ingredient ingredient, int amount) {
        throw new UnsupportedOperationException("Part 1: add to the stock");
    }

    /** How much of an ingredient is left. */
    public int stockOf(Ingredient ingredient) {
        throw new UnsupportedOperationException("Part 1: report the stock");
    }

    /** Whether the stock covers one drink of this recipe. */
    public boolean canBrew(String recipeName) {
        throw new UnsupportedOperationException("Part 1: compare the recipe with the stock");
    }

    /** Makes one drink: takes its ingredients from the stock and hands over the cup. */
    public Cup brew(String recipeName) {
        throw new UnsupportedOperationException("Part 1: check the stock, take the ingredients, hand over the cup");
    }
}
