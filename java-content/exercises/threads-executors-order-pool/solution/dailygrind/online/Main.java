package dailygrind.online;

import java.util.List;

/** One batch of online orders, one of them for a drink the kitchen cannot make. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        OrderProcessor processor = new OrderProcessor(new MenuKitchen(), 2);
        List<Order> batch =
                List.of(
                        new Order(1, "latte"),
                        new Order(2, "mocha"),
                        new Order(3, "unicorn frappe"),
                        new Order(4, "tea"));
        try {
            for (String ticket : processor.processAll(batch)) {
                System.out.println(ticket);
            }
        } finally {
            processor.shutdown();
        }
    }
}
