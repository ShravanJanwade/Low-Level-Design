package dailygrind.bakery;

import java.util.Objects;

/** Takes croissant orders from the phone app, for collection at the counter. */
public final class OrderApp {
    private final CroissantStock stock;

    public OrderApp(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Reserves one croissant if the stock allows it. */
    public boolean preOrderCroissant() {
        return stock.trySell();
    }
}
