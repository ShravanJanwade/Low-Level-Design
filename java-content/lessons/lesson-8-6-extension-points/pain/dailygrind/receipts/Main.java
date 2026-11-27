package dailygrind.receipts;

import java.io.IOException;
import java.io.StringReader;
import java.util.List;
import java.util.Map;
import java.util.Properties;

/** Reads the kiosk's receipt format from its settings and rings up one sale. */
public class Main {
    public static void main(String[] args) throws IOException {
        Properties config = new Properties();
        config.load(new StringReader("receipt.format=email\n")); // stands in for kiosk.properties

        String format = config.getProperty("receipt.format", "paper");
        Kiosk kiosk = new Kiosk(Map.of("latte", 450L, "muffin", 300L), format);
        System.out.println(kiosk.sell(List.of("latte", "muffin")));
    }
}
