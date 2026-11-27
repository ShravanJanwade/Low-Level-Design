package dailygrind.orders;

/** One morning: two orders at the till, the pickup screen, and the back-office report. */
public class Main {
    public static void main(String[] args) {
        InMemoryOrderStore store = new InMemoryOrderStore();
        Till till = new Till(store);

        till.order("latte", 450);
        till.order("mocha", 600);
        System.out.println(new PickupScreen(store).render());
        System.out.println(new BackOffice(store).dailyReport());
    }
}
