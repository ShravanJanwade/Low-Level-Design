package dailygrind.ordering;

import java.util.Map;

/** Places two orders with simple stand-ins for the real collaborators. */
public class Main {
    public static void main(String[] args) {
        long cardLimitCents = 1_000;
        OrderService service = new OrderService(
                new StockRoom(Map.of("latte", 1)),
                (customer, cents) -> cents <= cardLimitCents,
                (drink, customer) -> System.out.println("Kitchen: " + drink + " for " + customer),
                (customer, drink) -> System.out.println("Text queued for " + customer));
        System.out.println(service.placeOrder("Ana", "latte", 450));
        System.out.println(service.placeOrder("Ben", "latte", 450));
    }
}
