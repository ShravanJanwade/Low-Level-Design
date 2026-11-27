package coffeemachine.alert;

import java.util.EnumMap;
import java.util.Map;
import java.util.Objects;
import coffeemachine.model.Ingredient;

/**
 * One more listener: when an ingredient runs low, order enough to bring it back to its par level.
 * The machine does not change to support it; the shop subscribes it like the alert panel.
 */
public final class ReorderService implements StockListener {
    private final Supplier supplier;
    private final Map<Ingredient, Integer> parByIngredient = new EnumMap<>(Ingredient.class);

    public ReorderService(Supplier supplier, Map<Ingredient, Integer> parLevels) {
        this.supplier = Objects.requireNonNull(supplier, "supplier");
        parLevels.forEach((ingredient, par) -> {
            if (par < 1) {
                throw new IllegalArgumentException("A par level must be at least 1, got " + par + " for " + ingredient);
            }
            parByIngredient.put(ingredient, par);
        });
    }

    @Override
    public void onLowStock(LowStockAlert alert) {
        Integer par = parByIngredient.get(alert.ingredient());
        if (par != null && par > alert.amountLeft()) {
            supplier.order(alert.ingredient(), par - alert.amountLeft());
        }
    }
}
