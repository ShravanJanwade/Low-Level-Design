package dailygrind.giftcards;

/** Pays for three espressos with a card that holds exactly enough, then compares values and cards. */
public class Main {
    public static void main(String[] args) {
        Money espresso = Money.ofCents(110);
        Order order = new Order("A-17", espresso.plus(espresso).plus(espresso));
        GiftCard card = new GiftCard("G-1", Money.ofCents(330));

        GiftCardPayment payment = new GiftCardPayment();
        payment.pay(order, card);
        System.out.println("paid " + order.total() + ", card balance " + card.balance());

        System.out.println(Money.ofCents(2000).equals(Money.ofCents(2000)));
        GiftCard first = new GiftCard("G-2", Money.ofCents(2000));
        GiftCard second = new GiftCard("G-3", Money.ofCents(2000));
        System.out.println(first.equals(second));

        try {
            payment.pay(order, card);
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
