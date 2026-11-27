package dailygrind.orders;

import java.util.List;

/** Totals the day's sales from the SQL database, or from memory at the market stall. */
public class DailyReport {
    private final SqlOrderDatabase database;
    private final MemoryOrderStore memory;

    public DailyReport(SqlOrderDatabase database) {
        this.database = database;
        this.memory = null;
    }

    public DailyReport(MemoryOrderStore memory) {
        this.database = null;
        this.memory = memory;
    }

    public int orderCount() {
        if (database != null) {
            return database.selectRows("orders").size();
        }
        return memory.count();
    }

    public long totalCents() {
        long total = 0;
        if (database != null) {
            for (List<String> row : database.selectRows("orders")) {
                total += Long.parseLong(row.get(2));
            }
        } else {
            for (long price : memory.pricesCents()) {
                total += price;
            }
        }
        return total;
    }
}
