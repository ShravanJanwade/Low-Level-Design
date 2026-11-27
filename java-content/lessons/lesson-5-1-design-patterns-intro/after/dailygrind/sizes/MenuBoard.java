package dailygrind.sizes;

import java.util.ArrayList;
import java.util.List;

/** Lists a drink's price in every size, for the board above the counter. */
public final class MenuBoard {
    public List<String> lines(String drink, long basePriceCents) {
        List<String> lines = new ArrayList<>();
        for (CupSize size : CupSize.values()) {
            lines.add(drink + " " + size + ": " + size.priceCents(basePriceCents));
        }
        return lines;
    }
}
