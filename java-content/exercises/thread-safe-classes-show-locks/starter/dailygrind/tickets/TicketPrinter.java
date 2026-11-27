package dailygrind.tickets;

/** Prints tickets. Called under the show's lock, so one show's tickets print in sale order. */
public interface TicketPrinter {
    void print(Ticket ticket);
}
