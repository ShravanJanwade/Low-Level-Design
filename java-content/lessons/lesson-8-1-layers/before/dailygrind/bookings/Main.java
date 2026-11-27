package dailygrind.bookings;

/** Sets up the upstairs tables and books three parties. */
public class Main {
    public static void main(String[] args) {
        BookingDesk desk = new BookingDesk();
        desk.addTable(1, 2);
        desk.addTable(2, 4);
        desk.addTable(3, 6);

        desk.book("Maya", 2);
        desk.book("Sam", 6);
        desk.book("Priya", 5);
    }
}
