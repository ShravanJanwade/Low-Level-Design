package dailygrind.bakery;

import java.util.Objects;

/** Takes croissant orders from the phone app, for collection at the counter. */
public final class OrderApp {
    private static final int KEEP_FOR_WINDOW = 1;

    private final CroissantStock stock;

    public OrderApp(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Reserves one croissant, keeping the last one for the window display. */
    public boolean preOrderCroissant() {
        if (stock.left() > KEEP_FOR_WINDOW) {
            stock.takeOne();
            return true;
        }
        return false;
    }
}
