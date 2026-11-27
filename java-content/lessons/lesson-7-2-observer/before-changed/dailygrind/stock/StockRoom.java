package dailygrind.stock;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Tracks units per ingredient, and updates the menu board and the reorder list itself. */
public final class StockRoom {
    private static final int LOW_LEVEL = 3;

    private final Map<String, Integer> units = new HashMap<>();
    private final MenuBoard board;
    private final ReorderList reorders;
    private final LoyaltyApp loyalty;

    public StockRoom(MenuBoard board, ReorderList reorders, LoyaltyApp loyalty) {
        this.board = Objects.requireNonNull(board, "board");
        this.reorders = Objects.requireNonNull(reorders, "reorders");
        this.loyalty = Objects.requireNonNull(loyalty, "loyalty");
    }

    public void restock(String ingredient, int count) {
        change(ingredient, positive(count));
    }

    public void use(String ingredient, int count) {
        change(ingredient, -positive(count));
    }

    public int unitsOf(String ingredient) {
        return units.getOrDefault(ingredient, 0);
    }

    private void change(String ingredient, int delta) {
        int left = unitsOf(ingredient) + delta;
        if (left < 0) {
            throw new IllegalStateException("Only " + unitsOf(ingredient) + " " + ingredient + " left");
        }
        units.put(ingredient, left);
        if (left == 0) {
            board.markSoldOut(ingredient);
            loyalty.hide(ingredient);
        } else {
            board.markAvailable(ingredient);
            loyalty.show(ingredient);
        }
        if (left <= LOW_LEVEL) {
            reorders.add(ingredient);
        } else {
            reorders.remove(ingredient);
        }
    }

    private static int positive(int count) {
        if (count <= 0) {
            throw new IllegalArgumentException("count must be positive");
        }
        return count;
    }
}
