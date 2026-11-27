package dailygrind.orders;

/** Two cafés, two tills: each till numbers its own orders. */
public class Main {
    public static void main(String[] args) {
        Till downtown = new Till("Downtown");
        Till uptown = new Till("Uptown");

        Order latte = downtown.take("latte");
        Order mocha = downtown.take("mocha", 2);
        Order flatWhite = uptown.take("flat white");

        System.out.println(downtown.cafe() + ": " + latte.summary() + ", " + mocha.summary());
        System.out.println(uptown.cafe() + ": " + flatWhite.summary());
        System.out.println("Standard shots: " + Order.STANDARD_SHOTS);
    }
}
