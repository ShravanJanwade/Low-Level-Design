package dailygrind.rail;

/** Fills the rail until a ticket wraps around the ring, then shows both screens. */
public class Main {
    public static void main(String[] args) {
        TicketRail rail = new TicketRail(4);
        rail.add(new Ticket(11, "latte"));
        rail.add(new Ticket(12, "mocha"));
        rail.add(new Ticket(13, "americano"));
        rail.takeNext();
        rail.add(new Ticket(14, "flat white"));
        rail.add(new Ticket(15, "tea"));

        new KitchenScreen().lines(rail).forEach(System.out::println);
        System.out.println(new PickupBoard().line(rail));
    }
}
