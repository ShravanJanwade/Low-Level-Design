package dailygrind.orders;

/** A drink order and the ticket number the barista calls out. */
public class Order {
    static int nextTicket = 1;

    int ticket;
    String drink;

    Order(String drink) {
        this.ticket = nextTicket++;
        this.drink = drink;
    }
}
