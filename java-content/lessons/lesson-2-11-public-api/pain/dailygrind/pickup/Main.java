package dailygrind.pickup;

/** The pickup screen only wants to look at the next order. The barista then hands over the wrong one. */
public class Main {
    public static void main(String[] args) {
        PickupQueue queue = new PickupQueue();
        queue.add("A-17", false);
        queue.add("A-18", true);

        System.out.println("screen shows: " + queue.next());
        System.out.println("barista hands over: " + queue.next());
        System.out.println("then: " + queue.next());
    }
}
