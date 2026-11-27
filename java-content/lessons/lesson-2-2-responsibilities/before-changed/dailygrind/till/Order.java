package dailygrind.till;

import java.util.ArrayList;
import java.util.List;

/** A customer's order. It hands its own list of lines to anyone who asks. */
public class Order {
    private final String customer;
    private final List<OrderLine> lines = new ArrayList<>();

    public Order(String customer) {
        this.customer = customer;
    }

    public String getCustomer() {
        return customer;
    }

    public List<OrderLine> getLines() {
        return lines;
    }
}
