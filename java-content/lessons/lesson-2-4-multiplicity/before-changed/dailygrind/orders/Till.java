package dailygrind.orders;

/** Takes orders at the counter, and links each order to its customer both ways. */
public final class Till {
    public Order placeOrder(String drink, Customer customer) {
        Order order = new Order(drink, customer);
        customer.addOrder(order);
        return order;
    }

    public void moveOrder(Order order, Customer newCustomer) {
        order.customer().removeOrder(order);
        order.setCustomer(newCustomer);
        newCustomer.addOrder(order);
    }
}
