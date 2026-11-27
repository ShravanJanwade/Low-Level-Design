package dailygrind.menu;

/** Three espressos at $1.10 each. */
public class Main {
    public static void main(String[] args) {
        MenuItem espresso = new MenuItem("espresso", 1.10);
        Order order = new Order("A-17");
        order.add(espresso, 3);
        System.out.println("total: " + order.total());
    }
}
