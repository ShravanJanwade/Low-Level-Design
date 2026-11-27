package dailygrind.stations;

import java.util.Optional;

/** An order for one drink, to drink in at a table or to take away. */
public final class Order {
    public Order(Drink drink) {
        throw new UnsupportedOperationException("Keep the drink this takeaway order is for");
    }

    public Order(Drink drink, Table table) {
        throw new UnsupportedOperationException("Keep the drink and the table this order is for");
    }

    public Optional<Table> table() {
        throw new UnsupportedOperationException("Return the table, or empty for a takeaway order");
    }

    public String ticket() {
        throw new UnsupportedOperationException("Return text such as Latte for table 4, or Latte to take away");
    }
}
