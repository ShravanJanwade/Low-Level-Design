package dailygrind.bar;

/** A morning rush: two regular tickets, then two rush tickets from the app. */
public class Main {
    public static void main(String[] args) {
        BaristaQueue queue = new BaristaQueue();
        queue.add(new Ticket(41, "latte", false));
        queue.add(new Ticket(42, "mocha", false));
        queue.add(new Ticket(43, "flat white", true));
        queue.add(new Ticket(44, "tea", true));

        System.out.println("Up next: " + queue.upNext(3));
        System.out.println("Cancelled #42: " + queue.cancel(42));
        while (queue.size() > 0) {
            System.out.println("Making " + queue.next().orElseThrow());
        }
    }
}
