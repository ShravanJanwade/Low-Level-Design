package dailygrind.bookings;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/** The upstairs tables, and the seating rule: a party gets the smallest free table that fits. */
public final class FloorPlan {
    private final List<Table> tables;

    public FloorPlan(List<Table> tables) {
        this.tables = List.copyOf(tables);
    }

    /** The smallest table that seats the party and is not among the taken ones, if there is one. */
    public Optional<Table> bestTableFor(int partySize, Set<Integer> takenTables) {
        return tables.stream()
                .filter(table -> table.fits(partySize) && !takenTables.contains(table.number()))
                .min(Comparator.comparingInt(Table::seats));
    }
}
