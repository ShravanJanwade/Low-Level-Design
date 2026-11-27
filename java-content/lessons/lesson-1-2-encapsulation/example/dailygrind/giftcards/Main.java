package dailygrind.giftcards;

/** A latte through the till, then a payment the card can't cover. */
public class Main {
    public static void main(String[] args) {
        GiftCard card = new GiftCard("GC-7", 2_000);
        Till till = new Till();

        till.pay(card, 450);
        System.out.println("After a latte: " + card.balanceCents());

        try {
            till.pay(card, 5_000);
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        System.out.println("Still on the card: " + card.balanceCents());
    }
}
