package dailygrind.menu;

/** Three espressos at $1.10 each, now added up in whole cents. */
public class Main {
    public static void main(String[] args) {
        MenuItem espresso = new MenuItem("espresso", Money.ofCents(110));
        Order order = new Order("A-17");
        order.add(espresso, 3);
        System.out.println("total: " + order.total());
        System.out.println(order.total().equals(Money.ofCents(330)));
    }
}
