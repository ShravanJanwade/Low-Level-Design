package coffeemachine.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import coffeemachine.alert.StockListener;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.exception.UnknownRecipeException;
import coffeemachine.model.BaseDrink;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;
import coffeemachine.model.Recipe;

/** Daily Grind's coffee machine: one front for recipes, stock and brewing. */
public final class CoffeeMachine {
    private final Inventory inventory = new Inventory();
    private final Map<String, Recipe> recipeByName = new TreeMap<>();

    /** Teaches the machine a recipe. */
    public void addRecipe(Recipe recipe) {
        Objects.requireNonNull(recipe, "recipe");
        if (recipeByName.putIfAbsent(recipe.name(), recipe) != null) {
            throw new IllegalArgumentException("The machine already has a recipe called " + recipe.name());
        }
    }

    /** The names of every recipe, in alphabetical order. */
    public List<String> menu() {
        return List.copyOf(recipeByName.keySet());
    }

    /** Adds stock of one ingredient. */
    public void refill(Ingredient ingredient, int amount) {
        inventory.refill(ingredient, amount);
    }

    /** How much of an ingredient is left. */
    public int stockOf(Ingredient ingredient) {
        return inventory.amountOf(ingredient);
    }

    /** Whether the stock covers one drink of this recipe. */
    public boolean canBrew(String recipeName) {
        return inventory.shortfall(recipe(recipeName).ingredients()).isEmpty();
    }

    /** Makes one plain drink of this recipe. */
    public Cup brew(String recipeName) {
        return brew(drinkFor(recipeName));
    }

    /** The plain drink for a recipe, ready to wrap in add-ons. */
    public Drink drinkFor(String recipeName) {
        return new BaseDrink(recipe(recipeName));
    }

    /** Makes any drink, add-ons and all: takes its ingredients from the stock and hands over the cup. */
    public Cup brew(Drink drink) {
        Objects.requireNonNull(drink, "drink");
        Map<Ingredient, Integer> needs = drink.ingredients();
        Map<Ingredient, Integer> missing = inventory.shortfall(needs);
        if (!missing.isEmpty()) {
            throw new NotEnoughIngredientsException(drink.name(), missing);
        }
        inventory.take(needs);
        return new Cup(drink.name(), drink.priceCents());
    }

    /** Part 3: tell the listeners when a brew takes this ingredient from at or above the threshold to below it. */
    public void setLowStockThreshold(Ingredient ingredient, int threshold) {
        throw new UnsupportedOperationException("Part 3: remember the threshold for this ingredient");
    }

    /** Part 3: starts telling this listener about low stock. */
    public void addStockListener(StockListener listener) {
        throw new UnsupportedOperationException("Part 3: keep the listener");
    }

    /** Part 3: stops telling this listener about low stock. */
    public void removeStockListener(StockListener listener) {
        throw new UnsupportedOperationException("Part 3: forget the listener");
    }

    private Recipe recipe(String name) {
        Recipe recipe = recipeByName.get(Objects.requireNonNull(name, "name"));
        if (recipe == null) {
            throw new UnknownRecipeException(name);
        }
        return recipe;
    }
}
