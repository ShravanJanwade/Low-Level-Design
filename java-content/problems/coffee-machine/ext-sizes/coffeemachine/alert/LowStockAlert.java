package coffeemachine.alert;

import java.util.Objects;
import coffeemachine.model.Ingredient;

/** A brew has just taken an ingredient below the level the shop wants to be told about. */
public record LowStockAlert(Ingredient ingredient, int amountLeft, int threshold) {

    public LowStockAlert {
        Objects.requireNonNull(ingredient, "ingredient");
    }

    /** One line for a screen or a log, such as "Low on MILK: 150 ml left, alert below 200 ml". */
    public String describe() {
        return "Low on " + ingredient + ": " + amountLeft + " " + ingredient.unit() + " left, alert below "
                + threshold + " " + ingredient.unit();
    }
}
