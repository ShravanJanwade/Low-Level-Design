package dailygrind.orders;

import dailygrind.orders.exception.OrderNotFoundException;
import dailygrind.orders.model.Order;
import dailygrind.orders.repository.InMemoryOrderRepository;
import dailygrind.orders.service.OrderService;
import dailygrind.orders.strategy.HappyHourPricing;

/** Wires the packages together and runs the main flows. The only class that names every package. */
public class Main {
    public static void main(String[] args) {
        OrderService service = new OrderService(new InMemoryOrderRepository(), new HappyHourPricing());
        Order order = service.place("latte", 450);
        System.out.println(order.id() + " costs " + order.totalCents());
        System.out.println(Order.class.getName());
        try {
            service.find("A-99");
        } catch (OrderNotFoundException e) {
            System.out.println(e.getMessage());
        }
    }
}
