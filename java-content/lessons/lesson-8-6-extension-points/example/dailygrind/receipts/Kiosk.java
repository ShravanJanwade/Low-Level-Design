package dailygrind.receipts;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Supplier;

/** Rings up sales and builds each receipt with a fresh writer from the format it was given. */
public final class Kiosk {
    private final Map<String, Long> prices;
    private final Supplier<ReceiptWriter> receipts;

    public Kiosk(Map<String, Long> prices, Supplier<ReceiptWriter> receipts) {
        this.prices = Map.copyOf(prices);
        this.receipts = Objects.requireNonNull(receipts, "receipts");
    }

    /** Sells the items and returns the receipt. */
    public String sell(List<String> items) {
        ReceiptWriter receipt = receipts.get();
        for (String item : items) {
            receipt.addLine(item, priceOf(item));
        }
        return receipt.finish();
    }

    private long priceOf(String item) {
        Long price = prices.get(item);
        if (price == null) {
            throw new IllegalArgumentException("Not on the menu: " + item);
        }
        return price;
    }
}
