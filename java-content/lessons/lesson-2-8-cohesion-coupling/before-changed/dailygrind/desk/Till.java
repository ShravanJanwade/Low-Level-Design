package dailygrind.desk;

import java.util.List;

/** Rings up drinks, reading prices straight out of the desk's map. */
public class Till {
    private final CafeDesk desk;

    public Till(CafeDesk desk) {
        this.desk = desk;
    }

    public long totalCents(List<String> drinks) {
        long total = 0;
        for (String drink : drinks) {
            if (desk.retired().contains(drink)) {
                throw new IllegalArgumentException("No longer sold: " + drink);
            }
            total += desk.prices().get(drink);
        }
        return total;
    }
}
