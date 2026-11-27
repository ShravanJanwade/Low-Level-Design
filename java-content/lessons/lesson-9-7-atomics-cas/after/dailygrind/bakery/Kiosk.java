package dailygrind.bakery;

import java.util.Objects;

/** The self-service kiosk by the door. */
public final class Kiosk {
    private final CroissantStock stock;

    public Kiosk(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Sells one croissant if the stock allows it. */
    public boolean buyCroissant() {
        return stock.trySell();
    }
}
