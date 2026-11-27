package dailygrind.floor;

/** Seats a party, clears the table, then seats another party before anyone cleans it. */
public class Main {
    public static void main(String[] args) {
        Table window = new Table(7);
        Host host = new Host();

        host.seat(window);
        host.clear(window);
        System.out.println("occupied=" + window.isOccupied() + ", dirty=" + window.isDirty());

        host.seat(window); // nobody cleaned it, and nothing checks
        System.out.println("occupied=" + window.isOccupied() + ", dirty=" + window.isDirty());
    }
}
