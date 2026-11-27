package dailygrind.cafe;

import java.util.List;

/** Builds a small café model with all six relationships, then takes one order. */
public class Main {
    public static void main(String[] args) {
        Drink latte = new Drink("Latte", 450, 350);
        Drink mocha = new Drink("Mocha", 500, 350);
        Menu morning = new Menu("Morning", List.of(latte, mocha));
        Menu evening = new Menu("Evening", List.of(latte));
        System.out.println(morning.describe());
        System.out.println(evening.describe());

        Order order = new Order(new Customer("Ana"));
        order.add(latte, 2);
        System.out.println("Total: " + order.totalCents() + " cents");
        System.out.println(order.pay(new CardPayment("4242")));
    }
}
