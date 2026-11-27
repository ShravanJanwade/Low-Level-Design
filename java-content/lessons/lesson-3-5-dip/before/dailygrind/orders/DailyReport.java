package dailygrind.orders;

import java.util.List;

/** Totals the day's sales by reading order rows from the SQL database. */
public class DailyReport {
    private final SqlOrderDatabase database;

    public DailyReport(SqlOrderDatabase database) {
        this.database = database;
    }

    public int orderCount() {
        return database.selectRows("orders").size();
    }

    public long totalCents() {
        long total = 0;
        for (List<String> row : database.selectRows("orders")) {
            total += Long.parseLong(row.get(2));
        }
        return total;
    }
}
