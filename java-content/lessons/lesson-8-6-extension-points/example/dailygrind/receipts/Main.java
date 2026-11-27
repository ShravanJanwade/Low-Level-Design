package dailygrind.receipts;

import java.io.IOException;
import java.io.StringReader;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.function.Supplier;

/** The composition root: registers formats, reads the kiosk's setting, rings up two sales. */
public class Main {
    public static void main(String[] args) throws IOException {
        ReceiptFormats formats = new ReceiptFormats();
        formats.register("paper", PaperReceipt::new);
        formats.register("email", EmailReceipt::new);

        Properties config = new Properties();
        config.load(new StringReader("receipt.format=email\n")); // stands in for kiosk.properties
        Supplier<ReceiptWriter> format = formats.maker(config.getProperty("receipt.format", "paper"));

        Kiosk kiosk = new Kiosk(Map.of("latte", 450L, "muffin", 300L), format);
        System.out.println(kiosk.sell(List.of("latte", "muffin")));
        System.out.println();
        System.out.println(kiosk.sell(List.of("latte")));
        System.out.println();

        try {
            formats.maker("emial");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
