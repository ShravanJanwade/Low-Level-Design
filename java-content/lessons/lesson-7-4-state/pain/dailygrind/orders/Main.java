package dailygrind.orders;

/** Walks two orders through their statuses, including a request that is rejected. */
public class Main {
    public static void main(String[] args) {
        Order latte = new Order(12);
        latte.pay(450);
        System.out.println(latte.statusLine());
        latte.bump();
        System.out.println(latte.statusLine());

        Order mocha = new Order(13);
        mocha.pay(520);
        mocha.cancel();
        System.out.println(mocha.statusLine());
        try {
            mocha.bump();
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
