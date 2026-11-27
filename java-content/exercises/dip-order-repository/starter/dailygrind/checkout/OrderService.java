package dailygrind.checkout;

import java.util.List;

/** Places orders and makes every fifth drink free. It builds its own database and writes SQL rows itself. */
public class OrderService {
    private static final int FREE_EVERY = 5;
    private final MySqlOrderDatabase database = new MySqlOrderDatabase("jdbc:mysql://grind-db/cafe");

    public Order placeOrder(String customer, String drink, long priceCents) {
        int earlier = database.selectWhere("orders", 0, customer).size();
        long price = (earlier + 1) % FREE_EVERY == 0 ? 0 : priceCents;
        database.insertRow("orders", List.of(customer, drink, Long.toString(price)));
        return new Order(customer, drink, price);
    }

    public long totalSpentBy(String customer) {
        long total = 0;
        for (List<String> row : database.selectWhere("orders", 0, customer)) {
            total += Long.parseLong(row.get(2));
        }
        return total;
    }
}
