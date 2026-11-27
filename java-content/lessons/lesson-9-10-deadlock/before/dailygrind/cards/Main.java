package dailygrind.cards;

/** Ana and Ben swap some credit, one transfer at a time, then Ben merges his card into Ana's. */
public class Main {
    public static void main(String[] args) {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        CardTransfers transfers = new CardTransfers();

        transfers.transfer(ana, ben, 500);
        transfers.transfer(ben, ana, 300);
        System.out.println("Ana: " + ana.balanceCents() + " cents, Ben: " + ben.balanceCents() + " cents");

        new CardMerger().merge(ben, ana);
        System.out.println(
                "After Ben merges into Ana: Ana " + ana.balanceCents() + ", Ben " + ben.balanceCents());
    }
}
