package dailygrind.orders;

/** The downtown café takes two orders; then the new uptown café takes its first. */
public class Main {
    public static void main(String[] args) {
        Order latte = new Order("latte");
        Order mocha = new Order("mocha");
        System.out.println("Downtown: #" + latte.ticket + " " + latte.drink + ", #" + mocha.ticket + " " + mocha.drink);

        Order flatWhite = new Order("flat white"); // the uptown café's first order of the day
        System.out.println("Uptown: #" + flatWhite.ticket + " " + flatWhite.drink);
    }
}
