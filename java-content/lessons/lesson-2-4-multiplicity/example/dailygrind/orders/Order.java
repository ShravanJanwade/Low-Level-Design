package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** An order: one or more drinks, and a customer only if they gave a name. */
public final class Order {
    private final List<Drink> drinks = new ArrayList<>();
    private final Customer customer;

    private Order(Drink first, Customer customer) {
        drinks.add(Objects.requireNonNull(first, "first"));
        this.customer = customer;
    }

    public static Order forCustomer(Drink first, Customer customer) {
        return new Order(first, Objects.requireNonNull(customer, "customer"));
    }

    public static Order walkIn(Drink first) {
        return new Order(first, null);
    }

    public void add(Drink drink) {
        drinks.add(Objects.requireNonNull(drink, "drink"));
    }

    public void remove(Drink drink) {
        if (drinks.size() == 1 && drinks.contains(drink)) {
            throw new IllegalStateException("an order needs at least one drink");
        }
        drinks.remove(drink);
    }

    public int drinkCount() {
        return drinks.size();
    }

    public Optional<Customer> customer() {
        return Optional.ofNullable(customer);
    }
}
