package dailygrind.orders;

/** One customer, one card and two orders: every multiplicity from the diagram at work. */
public class Main {
    public static void main(String[] args) {
        Drink latte = new Drink("Latte", 450);
        Drink mocha = new Drink("Mocha", 500);

        Customer ana = new Customer("Ana");
        ana.addFavorite(latte);
        LoyaltyCard card = ana.issueCard();
        card.stamp();
        System.out.println("Card owner: " + card.owner().name() + ", stamps: " + card.stamps());

        Order named = Order.forCustomer(latte, ana);
        named.add(mocha);
        Order walkIn = Order.walkIn(mocha);
        System.out.println("Named order: " + named.drinkCount() + " drinks for " + nameOf(named));
        System.out.println("Walk-in order: " + walkIn.drinkCount() + " drink for " + nameOf(walkIn));
        try {
            walkIn.remove(mocha);
        } catch (IllegalStateException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }

    private static String nameOf(Order order) {
        return order.customer().map(Customer::name).orElse("nobody");
    }
}
