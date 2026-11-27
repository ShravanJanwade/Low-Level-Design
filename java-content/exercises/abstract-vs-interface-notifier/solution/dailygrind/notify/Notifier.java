package dailygrind.notify;

import java.util.List;

/** A way to reach a customer. OrderService works with any Notifier, including ones written later. */
public interface Notifier {
    void send(Customer customer, String message);

    /** Sends the same message to every customer. Every Notifier gets this for free. */
    default void sendToAll(List<Customer> customers, String message) {
        for (Customer customer : customers) {
            send(customer, message);
        }
    }
}
