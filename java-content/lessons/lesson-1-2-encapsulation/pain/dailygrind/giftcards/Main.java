package dailygrind.giftcards;

/** A latte through the till, then a manual correction that skips the till's check. */
public class Main {
    public static void main(String[] args) {
        GiftCard card = new GiftCard("GC-7", 2_000);
        new Till().pay(card, 450);
        System.out.println("After a latte: " + card.balanceCents);

        card.balanceCents -= 1_800; // a shift manager takes off a cake that was already paid for
        System.out.println("After the fix: " + card.balanceCents);
    }
}
