package coffeemachine.service;

import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import coffeemachine.alert.LowStockAlert;
import coffeemachine.alert.StockListener;
import coffeemachine.exception.NotEnoughIngredientsException;
import coffeemachine.exception.UnknownRecipeException;
import coffeemachine.model.BaseDrink;
import coffeemachine.model.Cup;
import coffeemachine.model.Drink;
import coffeemachine.model.Ingredient;
import coffeemachine.model.Recipe;
import coffeemachine.model.Size;

/** Daily Grind's coffee machine: one front for recipes, stock, brewing and low-stock alerts. */
public final class CoffeeMachine {
    private final Inventory inventory = new Inventory();
    private final Map<String, Recipe> recipeByName = new TreeMap<>();
    private final Map<Ingredient, Integer> thresholdByIngredient = new EnumMap<>(Ingredient.class);
    private final List<StockListener> listeners = new ArrayList<>();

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

    /** The plain regular drink for a recipe, ready to wrap in add-ons. */
    public Drink drinkFor(String recipeName) {
        return drinkFor(recipeName, Size.REGULAR);
    }

    /** The plain drink for a recipe in one size, ready to wrap in add-ons. */
    public Drink drinkFor(String recipeName, Size size) {
        return new BaseDrink(recipe(recipeName), size);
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
        announceLowStock(needs);
        return new Cup(drink.name(), drink.priceCents());
    }

    /** Tells the listeners when a brew takes this ingredient from at or above the threshold to below it. */
    public void setLowStockThreshold(Ingredient ingredient, int threshold) {
        Objects.requireNonNull(ingredient, "ingredient");
        if (threshold < 1) {
            throw new IllegalArgumentException("A threshold must be at least 1, got " + threshold);
        }
        thresholdByIngredient.put(ingredient, threshold);
    }

    /** Starts telling this listener about low stock. */
    public void addStockListener(StockListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    /** Stops telling this listener about low stock. */
    public void removeStockListener(StockListener listener) {
        listeners.remove(listener);
    }

    /** One alert per ingredient this brew took across its threshold: at or above before, below after. */
    private void announceLowStock(Map<Ingredient, Integer> taken) {
        List<LowStockAlert> alerts = new ArrayList<>();
        taken.forEach((ingredient, amount) -> {
            Integer threshold = thresholdByIngredient.get(ingredient);
            int left = inventory.amountOf(ingredient);
            if (threshold != null && left < threshold && left + amount >= threshold) {
                alerts.add(new LowStockAlert(ingredient, left, threshold));
            }
        });
        for (LowStockAlert alert : alerts) {
            for (StockListener listener : List.copyOf(listeners)) {
                listener.onLowStock(alert);
            }
        }
    }

    private Recipe recipe(String name) {
        Recipe recipe = recipeByName.get(Objects.requireNonNull(name, "name"));
        if (recipe == null) {
            throw new UnknownRecipeException(name);
        }
        return recipe;
    }
}
