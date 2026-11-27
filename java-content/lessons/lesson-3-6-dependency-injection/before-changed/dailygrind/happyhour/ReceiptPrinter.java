package dailygrind.happyhour;

import java.time.LocalTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

/** Prints one line per sale, starting with the time. It reads the system clock itself. */
public class ReceiptPrinter {
    private static final ZoneId CAFE_ZONE = ZoneId.of("Europe/London");
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    public String print(String item, long priceCents) {
        return LocalTime.now(CAFE_ZONE).format(TIME) + " " + item + " " + priceCents;
    }
}
