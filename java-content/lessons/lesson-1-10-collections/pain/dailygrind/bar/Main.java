package dailygrind.bar;

/** Two regular orders, then a rush order from the app. */
public class Main {
    public static void main(String[] args) {
        BaristaQueue queue = new BaristaQueue();
        queue.add(new Ticket(41, "latte", false));
        queue.add(new Ticket(42, "mocha", false));
        queue.add(new Ticket(43, "flat white", true));

        System.out.println("Up next: " + new PickupScreen().upNext(queue, 3));
        System.out.println("Making " + queue.next());
    }
}
