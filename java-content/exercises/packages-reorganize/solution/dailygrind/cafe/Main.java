package dailygrind.cafe;

import dailygrind.cafe.exception.OrderNotFoundException;
import dailygrind.cafe.model.Order;
import dailygrind.cafe.service.OrderService;

/** Runs the café app's main flows. */
public class Main {
    public static void main(String[] args) {
        OrderService service = CafeApp.start();
        Order order = service.place("latte", 500);
        System.out.println(order.id() + " costs " + order.totalCents());
        try {
            service.find("A-99");
        } catch (OrderNotFoundException e) {
            System.out.println(e.getMessage());
        }
    }
}
