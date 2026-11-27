package dailygrind.orders;

/** Opens the café, takes three orders, and shows what the bus, the kitchen and loyalty saw. */
public class Main {
    public static void main(String[] args) {
        Cafe cafe = Cafe.open();
        cafe.events().subscribe(OrderPlaced.class, event -> System.out.println("Heard: " + event));

        cafe.orders().placeOrder("Maya", "latte");
        cafe.orders().placeOrder("Sam", "mocha");
        cafe.orders().placeOrder("Maya", "flat white");

        System.out.println("Kitchen: " + cafe.kitchen().tickets());
        System.out.println("Maya has " + cafe.loyalty().stamps("Maya") + " stamps");
    }
}
