package dailygrind.pickup;

/** The screen asks as often as it likes; only the barista changes the queue. */
public class Main {
    public static void main(String[] args) {
        PickupQueue queue = new PickupQueue();
        queue.addWalkIn("A-17");
        queue.addPreOrder("A-18");

        System.out.println("screen shows: " + queue.nextUp().orElse("nobody"));
        System.out.println("screen still shows: " + queue.nextUp().orElse("nobody"));

        queue.handOverNext();
        queue.handOverNext();
        System.out.println("screen shows: " + queue.nextUp().orElse("nobody"));

        try {
            queue.handOverNext();
        } catch (IllegalStateException e) {
            System.out.println("barista: " + e.getMessage());
        }
    }
}
