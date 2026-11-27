package dailygrind.orders;

/** Builds two record orders, one of them through the chained constructor. */
public class Main {
    public static void main(String[] args) {
        Order latte = new Order(1, "latte");
        Order mocha = new Order(2, "mocha", 2);
        System.out.println(latte.drink() + ": " + latte.shots() + " shot");
        System.out.println(mocha.drink() + ": " + mocha.shots() + " shots");
    }
}
