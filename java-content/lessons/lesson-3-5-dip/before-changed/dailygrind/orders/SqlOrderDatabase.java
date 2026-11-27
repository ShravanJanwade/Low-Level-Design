package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The café's SQL database, simulated in memory: each order is a row of text in the "orders" table. */
public class SqlOrderDatabase {
    private final String url;
    private final List<List<String>> orderRows = new ArrayList<>();

    public SqlOrderDatabase(String url) {
        this.url = url;
    }

    public void insertRow(String table, List<String> values) {
        checkTable(table);
        orderRows.add(List.copyOf(values));
    }

    public List<List<String>> selectRows(String table) {
        checkTable(table);
        return List.copyOf(orderRows);
    }

    private void checkTable(String table) {
        if (!table.equals("orders")) {
            throw new IllegalArgumentException("No table named " + table + " at " + url);
        }
    }
}
