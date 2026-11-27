package dailygrind.shows;

/** Ana tries to buy a fifth ticket; Ben's first ticket is unaffected. */
public class Main {
    public static void main(String[] args) {
        TicketLimits limits = new TicketLimits();

        for (int ticket = 1; ticket <= 5; ticket++) {
            System.out.println("Ana, ticket " + ticket + ": " + limits.tryTake("Ana"));
        }
        System.out.println("Ben, ticket 1: " + limits.tryTake("Ben"));
    }
}
