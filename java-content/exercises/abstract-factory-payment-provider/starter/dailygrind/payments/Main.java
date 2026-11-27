package dailygrind.payments;

/** Takes a card payment at the counter, then refunds it. */
public class Main {
    public static void main(String[] args) {
        PaymentDesk cards = new PaymentDesk(new CardProvider());
        String charge = cards.pay("4000123412341234", 450);
        System.out.println(charge);
        System.out.println(cards.refund(charge, 450));
    }
}
