package dailygrind.giftcards;

/** Sells a gift card, takes a payment, tops it up and checks a big order. */
public class Main {
    public static void main(String[] args) {
        GiftCard card = new GiftCard("GC-1042", 2_000);
        card.pay(450);
        card.topUp(1_000);
        System.out.println(card.code() + " holds " + card.balanceCents() + " cents after "
                + card.paymentCount() + " payment");
        System.out.println("can cover a 3000-cent order: " + card.canCover(3_000));
    }
}
