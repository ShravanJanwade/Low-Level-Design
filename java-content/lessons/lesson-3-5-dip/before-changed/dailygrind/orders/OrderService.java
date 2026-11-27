package dailygrind.orders;

import java.util.List;

/** Places café orders in the SQL database, or in memory at the market stall. */
public class OrderService {
    private final SqlOrderDatabase database;
    private final MemoryOrderStore memory;
    private int nextNumber = 1;

    public OrderService(SqlOrderDatabase database) {
        this.database = database;
        this.memory = null;
    }

    public OrderService(MemoryOrderStore memory) {
        this.database = null;
        this.memory = memory;
    }

    public String placeOrder(String drink, long priceCents) {
        if (priceCents <= 0) {
            throw new IllegalArgumentException("A drink must cost something");
        }
        String id = "A-" + nextNumber++;
        if (database != null) {
            database.insertRow("orders", List.of(id, drink, Long.toString(priceCents)));
        } else {
            memory.add(id, priceCents);
        }
        return id;
    }
}
