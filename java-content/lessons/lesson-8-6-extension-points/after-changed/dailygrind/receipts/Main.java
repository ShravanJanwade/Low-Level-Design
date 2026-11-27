package dailygrind.receipts;

import java.io.IOException;
import java.io.StringReader;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.function.Supplier;

/** The composition root: registers the formats, then rings up one sale in the configured one. */
public class Main {
    public static void main(String[] args) throws IOException {
        ReceiptFormats formats = new ReceiptFormats();
        formats.register("paper", PaperReceipt::new);
        formats.register("email", EmailReceipt::new);
        formats.register("sms", SmsReceipt::new);

        Properties config = new Properties();
        config.load(new StringReader("receipt.format=email\n")); // stands in for kiosk.properties

        Supplier<ReceiptWriter> format = formats.maker(config.getProperty("receipt.format", "paper"));
        Kiosk kiosk = new Kiosk(Map.of("latte", 450L, "muffin", 300L), format);
        System.out.println(kiosk.sell(List.of("latte", "muffin")));
    }
}
