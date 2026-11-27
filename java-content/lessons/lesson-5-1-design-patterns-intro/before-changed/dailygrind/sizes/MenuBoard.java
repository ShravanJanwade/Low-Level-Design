package dailygrind.sizes;

import java.util.ArrayList;
import java.util.List;

/** Lists a drink's price in every size, for the board above the counter. */
public final class MenuBoard {
    private static final List<String> SIZES = List.of("SMALL", "MEDIUM", "LARGE", "EXTRA_LARGE");

    public List<String> lines(String drink, long basePriceCents) {
        List<String> lines = new ArrayList<>();
        for (String size : SIZES) {
            long price = SizePricingFactory.create(size).priceCents(basePriceCents);
            lines.add(drink + " " + size + ": " + price);
        }
        return lines;
    }
}
