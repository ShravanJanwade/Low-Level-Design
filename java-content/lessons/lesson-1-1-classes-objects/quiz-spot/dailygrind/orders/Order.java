package dailygrind.orders;

/** A drink order with two bugs that make every order print the wrong summary. */
public class Order {
    private static String drink;
    private int ticket;

    public Order(int ticket, String drink) {
        ticket = ticket;
        this.drink = drink;
    }

    public String summary() {
        return "#" + ticket + " " + drink;
    }
}
