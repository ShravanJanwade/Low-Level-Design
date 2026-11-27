package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** Saves orders as rows of text in the café's SQL database, simulated in memory. */
public final class SqlOrderRepository implements OrderRepository {
    private static final int ID = 0;
    private static final int DRINK = 1;
    private static final int PRICE = 2;
    private final List<List<String>> orderRows = new ArrayList<>();

    @Override
    public void save(Order order) {
        orderRows.add(List.of(order.id(), order.drink(), Long.toString(order.priceCents())));
    }

    @Override
    public List<Order> findAll() {
        List<Order> orders = new ArrayList<>();
        for (List<String> row : orderRows) {
            orders.add(new Order(row.get(ID), row.get(DRINK), Long.parseLong(row.get(PRICE))));
        }
        return orders;
    }
}
