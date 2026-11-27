package dailygrind.bakery;

import java.util.Objects;

/** Sells croissants at the counter. */
public final class Till {
    private final CroissantStock stock;

    public Till(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Sells one croissant if the case is not empty. */
    public boolean sellCroissant() {
        if (stock.left() > 0) {
            stock.takeOne();
            return true;
        }
        return false;
    }
}
