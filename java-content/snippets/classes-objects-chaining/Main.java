public class Main {
    static class Order {
        Order(String drink) {
            this(drink, 1);
            System.out.println("short constructor done");
        }

        Order(String drink, int shots) {
            System.out.println("full constructor: " + drink + " x" + shots);
        }
    }

    public static void main(String[] args) {
        new Order("latte");
        new Order("mocha", 2);
    }
}
