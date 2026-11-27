package dailygrind.floor;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Remembers which table number stands on which cell of the floor plan. */
public final class FloorPlan {
    private final Map<Point, Integer> tables = new HashMap<>();

    public void placeTable(Point cell, int tableNumber) {
        tables.put(cell, tableNumber);
    }

    public Optional<Integer> tableAt(Point cell) {
        return Optional.ofNullable(tables.get(cell));
    }

    public int tableCount() {
        return tables.size();
    }
}
