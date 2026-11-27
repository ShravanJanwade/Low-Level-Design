package dailygrind.orders;

import java.util.List;

/** One morning: one store plays three roles, and a training screen needs no store at all. */
public class Main {
    public static void main(String[] args) {
        InMemoryOrderStore store = new InMemoryOrderStore();
        Till till = new Till(store);

        till.order("latte", 450);
        till.order("mocha", 600);
        System.out.println(new PickupScreen(store).render());
        System.out.println(new BackOffice(store).dailyReport());

        PickupQueue training = () -> List.of("flat white");
        System.out.println("training screen: " + new PickupScreen(training).render());
    }
}
