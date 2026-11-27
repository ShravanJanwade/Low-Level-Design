package dailygrind.bakery;

import java.util.Objects;

/** Sells croissants at the counter. */
public final class Till {
    private static final int KEEP_FOR_WINDOW = 1;

    private final CroissantStock stock;

    public Till(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Sells one croissant, keeping the last one for the window display. */
    public boolean sellCroissant() {
        if (stock.left() > KEEP_FOR_WINDOW) {
            stock.takeOne();
            return true;
        }
        return false;
    }
}
