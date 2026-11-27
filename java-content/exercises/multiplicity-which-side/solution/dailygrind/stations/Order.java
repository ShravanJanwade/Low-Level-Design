package dailygrind.stations;

import java.util.Objects;
import java.util.Optional;

/** An order for one drink, to drink in at a table or to take away. */
public final class Order {
    private final Drink drink;
    private final Table table;

    public Order(Drink drink) {
        this.drink = Objects.requireNonNull(drink, "drink");
        this.table = null;
    }

    public Order(Drink drink, Table table) {
        this.drink = Objects.requireNonNull(drink, "drink");
        this.table = Objects.requireNonNull(table, "table");
    }

    public Optional<Table> table() {
        return Optional.ofNullable(table);
    }

    public String ticket() {
        String where = table == null ? "to take away" : "for table " + table.number();
        return drink.name() + " " + where;
    }
}
