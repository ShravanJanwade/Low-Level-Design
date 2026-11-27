package dailygrind.bakery;

import java.util.Objects;

/** The self-service kiosk by the door. */
public final class Kiosk {
    private static final int KEEP_FOR_WINDOW = 1;

    private final CroissantStock stock;

    public Kiosk(CroissantStock stock) {
        this.stock = Objects.requireNonNull(stock, "stock");
    }

    /** Sells one croissant, keeping the last one for the window display. */
    public boolean buyCroissant() {
        if (stock.left() > KEEP_FOR_WINDOW) {
            stock.takeOne();
            return true;
        }
        return false;
    }
}
