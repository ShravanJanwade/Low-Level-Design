package dailygrind.ordering;

import java.util.Map;

/** Places two orders at the till, then lets the text outbox catch up. */
public class Main {
    public static void main(String[] args) {
        TextOutbox texts = new TextOutbox();
        OrderService service = new OrderService(
                new Inventory(Map.of("latte", 1)), new PaymentGateway(), new KitchenScreen(), texts);

        System.out.println("Till: " + service.placeOrder("Ana", "latte", 450));
        System.out.println("Till: " + service.placeOrder("Ben", "mocha", 500));
        texts.deliverAll();
    }
}
