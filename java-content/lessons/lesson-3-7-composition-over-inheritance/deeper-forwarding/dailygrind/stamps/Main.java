package dailygrind.stamps;

/** One stamp, then three at once: the wrapper counts each exactly once. */
public class Main {
    public static void main(String[] args) {
        PromoCard card = new PromoCard(new StampCard());
        card.stamp();
        card.stampAll(3);
        System.out.println(card.stamps() + " " + card.given());
    }
}
