package dailygrind.smells;

import java.util.ArrayList;
import java.util.List;

/** Rings up sales and refunds: adds the tax, prints the receipt and keeps the day's log. */
public class Register {
    private final List<String> log = new ArrayList<>();

    public String sell(String drink, long priceCents) {
        long taxCents = priceCents * 8 / 100;
        long totalCents = priceCents + taxCents;
        log.add(drink + ";" + totalCents);
        return "DAILY GRIND\n" + drink + " " + priceCents + "\ntax " + taxCents + "\ntotal " + totalCents;
    }

    public long refund(String drink, long priceCents) {
        long totalCents = priceCents + priceCents * 8 / 100;
        log.add(drink + ";-" + totalCents);
        return totalCents;
    }

    public List<String> log() {
        return List.copyOf(log);
    }
}
