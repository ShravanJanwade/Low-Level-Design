package dailygrind.bookings;

/** Sets up the upstairs tables, books three parties and prints what happened. */
public class Main {
    public static void main(String[] args) {
        BookingDesk desk = new BookingDesk();
        desk.addTable(1, 2);
        desk.addTable(2, 4);
        desk.addTable(3, 6);

        book(desk, "Maya", 2);
        book(desk, "Sam", 6);
        book(desk, "Priya", 5);
    }

    private static void book(BookingDesk desk, String customer, int partySize) {
        try {
            Booking booking = desk.book(customer, partySize);
            long cents = booking.depositCents();
            System.out.println("Booked " + booking.id() + " for " + customer + ": table " + booking.tableNumber()
                    + ", deposit " + cents / 100 + "." + String.format("%02d", cents % 100));
        } catch (IllegalStateException e) {
            System.out.println("Sorry " + customer + ". " + e.getMessage());
        }
    }
}
