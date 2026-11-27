package dailygrind.orders;

/** Ana orders twice. The order knows Ana, and Ana's list knows the order. */
public class Main {
    public static void main(String[] args) {
        Customer ana = new Customer("Ana");
        Till till = new Till();
        Order latte = till.placeOrder("latte", ana);
        till.placeOrder("mocha", ana);
        System.out.println(latte.drink() + " belongs to " + latte.customer().name());
        System.out.println(ana.name() + " has " + ana.orders().size() + " orders");
    }
}
