package dailygrind.desk;

import java.util.List;
import java.util.Map;

/** The board above the counter: every drink and its price, in name order. */
public class MenuBoard {
    private final CafeDesk desk;

    public MenuBoard(CafeDesk desk) {
        this.desk = desk;
    }

    public List<String> lines() {
        return desk.prices().entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> entry.getKey() + " " + entry.getValue())
                .toList();
    }
}
