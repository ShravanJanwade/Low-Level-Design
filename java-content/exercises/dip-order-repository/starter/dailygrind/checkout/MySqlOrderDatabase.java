package dailygrind.checkout;

import java.util.ArrayList;
import java.util.List;

/** The café's MySQL database, simulated in memory: each order is a row of text in the "orders" table. */
public class MySqlOrderDatabase {
    private final String url;
    private final List<List<String>> rows = new ArrayList<>();

    public MySqlOrderDatabase(String url) {
        this.url = url;
    }

    public void insertRow(String table, List<String> values) {
        checkTable(table);
        rows.add(List.copyOf(values));
    }

    public List<List<String>> selectWhere(String table, int column, String value) {
        checkTable(table);
        List<List<String>> matches = new ArrayList<>();
        for (List<String> row : rows) {
            if (row.get(column).equals(value)) {
                matches.add(row);
            }
        }
        return matches;
    }

    private void checkTable(String table) {
        if (!table.equals("orders")) {
            throw new IllegalArgumentException("No table named " + table + " at " + url);
        }
    }
}
