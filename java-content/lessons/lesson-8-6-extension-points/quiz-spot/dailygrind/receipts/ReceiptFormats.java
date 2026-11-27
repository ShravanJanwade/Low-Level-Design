package dailygrind.receipts;

import java.util.HashMap;
import java.util.Map;
import java.util.function.Supplier;

/** Receipt formats by name. */
public final class ReceiptFormats {
    private final Map<String, ReceiptWriter> writers = new HashMap<>();

    public void register(String name, Supplier<ReceiptWriter> maker) {
        writers.put(name, maker.get());
    }

    public ReceiptWriter writerFor(String name) {
        if (name.equals("sms")) {
            return new SmsReceipt();
        }
        return writers.getOrDefault(name, new PaperReceipt());
    }
}
