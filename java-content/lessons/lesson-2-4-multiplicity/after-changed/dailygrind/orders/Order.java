package dailygrind.orders;

import java.util.Objects;

/** An order, which knows its customer. The link is one-way: customers know nothing of orders. */
public final class Order {
    private final String drink;
    private Customer customer;

    public Order(String drink, Customer customer) {
        this.drink = Objects.requireNonNull(drink, "drink");
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public String drink() {
        return drink;
    }

    public Customer customer() {
        return customer;
    }

    public void moveTo(Customer newCustomer) {
        this.customer = Objects.requireNonNull(newCustomer, "customer");
    }
}
