package dailygrind.giftcards;

/** Two tills charge the family card, one after the other. */
public class Main {
    private static final String CARD = "family-card";
    private static final long LATTE_AND_CAKE_CENTS = 450;

    public static void main(String[] args) {
        PaymentDesk desk = new PaymentDesk();
        desk.issue(CARD, 500);
        Till front = new Till(desk);
        Till patio = new Till(desk);

        System.out.println("Front till: " + result(front.charge(CARD, LATTE_AND_CAKE_CENTS)));
        System.out.println("Patio till: " + result(patio.charge(CARD, LATTE_AND_CAKE_CENTS)));
        System.out.println("Balance left: " + desk.balanceOf(CARD) + " cents");
        System.out.println("Takings: " + desk.takingsCents() + " cents");
    }

    private static String result(boolean paid) {
        return paid ? "paid" : "declined";
    }
}
