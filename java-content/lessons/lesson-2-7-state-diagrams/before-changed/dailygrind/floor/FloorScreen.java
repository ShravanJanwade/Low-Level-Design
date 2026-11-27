package dailygrind.floor;

import java.util.List;

/** The host's screen: which tables can take a new party right now. */
public class FloorScreen {
    public List<Integer> freeTables(List<Table> tables) {
        return tables.stream()
                .filter(table -> !table.isOccupied() && !table.isDirty() && !table.isReserved())
                .map(Table::number)
                .toList();
    }
}
