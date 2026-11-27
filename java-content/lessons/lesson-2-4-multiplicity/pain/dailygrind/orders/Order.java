package dailygrind.orders;

/** An order, which knows the customer who placed it. */
public final class Order {
    private final String drink;
    private final Customer customer;

    public Order(String drink, Customer customer) {
        this.drink = drink;
        this.customer = customer;
    }

    public String drink() {
        return drink;
    }

    public Customer customer() {
        return customer;
    }
}
