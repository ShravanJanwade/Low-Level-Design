package dailygrind.fulfillment;

/** Java 21: a sealed set of fulfillments, and a switch the compiler checks for missing cases. */
public class Main {
    sealed interface Fulfillment permits Pickup, Table, Delivery {}

    record Pickup() implements Fulfillment {}

    record Table(int number) implements Fulfillment {}

    record Delivery(String address) implements Fulfillment {}

    static String ticket(Fulfillment fulfillment) {
        return switch (fulfillment) {
            case Pickup pickup -> "Counter pickup";
            case Table table -> "Table " + table.number();
            case Delivery delivery -> "Deliver to " + delivery.address();
        };
    }

    public static void main(String[] args) {
        System.out.println(ticket(new Pickup()));
        System.out.println(ticket(new Table(4)));
        System.out.println(ticket(new Delivery("12 Mill Lane")));
    }
}
