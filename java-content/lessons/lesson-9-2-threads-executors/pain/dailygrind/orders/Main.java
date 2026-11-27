package dailygrind.orders;

import java.util.List;

/** Three online orders, three new threads, and one drink the kitchen cannot make. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        OrderDesk desk = new OrderDesk(new Kitchen());
        List<Order> orders =
                List.of(new Order(1, "latte"), new Order(2, "mocha"), new Order(3, "unicorn frappe"));

        for (String ticket : desk.prepareAll(orders)) {
            System.out.println(ticket);
        }
    }
}
