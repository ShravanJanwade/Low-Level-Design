package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's order: the items rung up at the till, in the order they were added. */
public final class Order {
    private final String customer;
    private final List<String> items;

    public Order(String customer, List<String> items) {
        this.customer = Objects.requireNonNull(customer, "customer");
        this.items = new ArrayList<>(Objects.requireNonNull(items, "items"));
    }

    public String getCustomer() {
        return customer;
    }

    public List<String> getItems() {
        return List.copyOf(items);
    }

    public void addItem(String item) {
        items.add(Objects.requireNonNull(item, "item"));
    }

    public int itemCount() {
        return items.size();
    }
}
