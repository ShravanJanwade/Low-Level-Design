package dailygrind.happyhour;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

/** Prints one line per sale, starting with the time. It reads the system clock itself. */
public class ReceiptPrinter {
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    public String print(String item, long priceCents) {
        return LocalTime.now().format(TIME) + " " + item + " " + priceCents;
    }
}
