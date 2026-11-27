package dailygrind.giftcards;

/** Two tills charge the family card, one after the other, which is all a test ever does. */
public class Main {
    private static final long LATTE_AND_CAKE_CENTS = 450;

    public static void main(String[] args) {
        Takings takings = new Takings();
        GiftCard card = new GiftCard(500);
        Till front = new Till(takings);
        Till patio = new Till(takings);

        System.out.println("Front till: " + result(front.charge(card, LATTE_AND_CAKE_CENTS)));
        System.out.println("Patio till: " + result(patio.charge(card, LATTE_AND_CAKE_CENTS)));
        System.out.println("Balance left: " + card.balanceCents() + " cents");
        System.out.println("Takings: " + takings.totalCents() + " cents");
    }

    private static String result(boolean paid) {
        return paid ? "paid" : "declined";
    }
}
