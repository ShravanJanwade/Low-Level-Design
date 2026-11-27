package dailygrind.receipts;

import java.util.List;
import java.util.Map;
import java.util.Set;

/** Rings up sales and builds each receipt in the format the kiosk was set up with. */
public final class Kiosk {
    private static final Set<String> FORMATS = Set.of("paper", "email", "sms");

    private final Map<String, Long> prices;
    private final String format;

    public Kiosk(Map<String, Long> prices, String format) {
        if (!FORMATS.contains(format)) {
            throw new IllegalArgumentException("Unknown receipt format: " + format);
        }
        this.prices = Map.copyOf(prices);
        this.format = format;
    }

    /** Sells the items and returns the receipt. */
    public String sell(List<String> items) {
        ReceiptWriter receipt = ReceiptFactory.create(format);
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
