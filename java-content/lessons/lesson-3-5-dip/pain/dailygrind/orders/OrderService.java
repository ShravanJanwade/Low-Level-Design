package dailygrind.orders;

import java.util.List;

/** Places café orders and writes each one as a row in the SQL database. */
public class OrderService {
    private final SqlOrderDatabase database;
    private int nextNumber = 1;

    public OrderService(SqlOrderDatabase database) {
        this.database = database;
    }

    public String placeOrder(String drink, long priceCents) {
        if (priceCents <= 0) {
            throw new IllegalArgumentException("A drink must cost something");
        }
        String id = "A-" + nextNumber++;
        database.insertRow("orders", List.of(id, drink, Long.toString(priceCents)));
        return id;
    }
}
