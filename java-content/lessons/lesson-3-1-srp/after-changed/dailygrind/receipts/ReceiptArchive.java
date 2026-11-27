package dailygrind.receipts;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Keeps a copy of every receipt. Its one reason to change: how receipts are stored. */
public class ReceiptArchive {
    private final Map<Integer, String> receipts = new LinkedHashMap<>();

    public void save(int orderNumber, String receipt) {
        receipts.put(orderNumber, Objects.requireNonNull(receipt, "receipt"));
    }

    public Optional<String> find(int orderNumber) {
        return Optional.ofNullable(receipts.get(orderNumber));
    }

    public int size() {
        return receipts.size();
    }
}
