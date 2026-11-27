package coffeemachine.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.exception.UnknownRecipeException;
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

    /** Makes one drink: takes its ingredients from the stock and hands over the cup. */
    public Cup brew(String recipeName) {
        Recipe recipe = recipe(recipeName);
        Map<Ingredient, Integer> missing = inventory.shortfall(recipe.ingredients());
        if (!missing.isEmpty()) {
            throw new NotEnoughIngredientsException(recipe.name(), missing);
        }
        inventory.take(recipe.ingredients());
        return new Cup(recipe.name(), recipe.priceCents());
    }

    /** Part 2: the plain drink for a recipe, ready to wrap in add-ons. */
    public Drink drinkFor(String recipeName) {
        throw new UnsupportedOperationException("Part 2: make a Drink from the recipe");
    }

    /** Part 2: makes any drink, add-ons and all: takes its ingredients and hands over the cup. */
    public Cup brew(Drink drink) {
        throw new UnsupportedOperationException("Part 2: check the stock for the drink's ingredients, take them, hand over the cup");
    }

    private Recipe recipe(String name) {
        Recipe recipe = recipeByName.get(Objects.requireNonNull(name, "name"));
        if (recipe == null) {
            throw new UnknownRecipeException(name);
        }
        return recipe;
    }
}
