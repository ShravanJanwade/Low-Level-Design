package dailygrind.fulfillment;

/** Shows customers how many minutes until their order is ready. */
public class WaitBoard {
    public int minutes(Order order) {
        return order.fulfillment().prepMinutes();
    }
}
