package dailygrind.rewards;

/** A customer with seven stamps asks for a free latte. */
public class Main {
    public static void main(String[] args) {
        StampCard card = new StampCard("C-42", 7);
        System.out.println(new Till().redeem(card, "latte"));
        System.out.println("Stamps left: " + card.stamps());
    }
}
