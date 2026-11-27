package dailygrind.floor;

/** Walks table 7 around its diagram, including two events that get rejected. */
public class Main {
    public static void main(String[] args) {
        Pager pager = message -> System.out.println("pager: " + message);
        Table window = new Table(7, 4, pager);

        window.seat(3);
        window.leave();
        System.out.println("status: " + window.status());

        try {
            window.seat(2);
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage());
        }

        window.clean();
        try {
            window.seat(6);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
        System.out.println("status: " + window.status());
    }
}
