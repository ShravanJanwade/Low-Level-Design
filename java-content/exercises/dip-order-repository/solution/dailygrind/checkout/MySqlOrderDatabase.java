package dailygrind.checkout;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The café's MySQL database, simulated in memory. It stores OrderService's orders as rows of text. */
public class MySqlOrderDatabase implements OrderRepository {
    private static final String TABLE = "orders";
    private static final int CUSTOMER = 0;
    private static final int DRINK = 1;
    private static final int PRICE = 2;
    private final String url;
    private final List<List<String>> rows = new ArrayList<>();

    public MySqlOrderDatabase(String url) {
        this.url = Objects.requireNonNull(url, "url");
    }

    @Override
    public void save(Order order) {
        insertRow(TABLE, List.of(order.customer(), order.drink(), Long.toString(order.priceCents())));
    }

    @Override
    public List<Order> findByCustomer(String customer) {
        List<Order> orders = new ArrayList<>();
        for (List<String> row : selectWhere(TABLE, CUSTOMER, customer)) {
            orders.add(new Order(row.get(CUSTOMER), row.get(DRINK), Long.parseLong(row.get(PRICE))));
        }
        return orders;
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
        if (!table.equals(TABLE)) {
            throw new IllegalArgumentException("No table named " + table + " at " + url);
        }
    }
}
