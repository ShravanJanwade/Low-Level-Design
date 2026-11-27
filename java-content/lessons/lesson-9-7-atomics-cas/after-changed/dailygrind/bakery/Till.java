package dailygrind.bakery;

import java.util.Objects;

/** Sells croissants at the counter. */
public final class Till {
    private final CroissantStock stock;

    public Till(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Sells one croissant if the stock allows it. */
    public boolean sellCroissant() {
        return stock.trySell();
    }
}
