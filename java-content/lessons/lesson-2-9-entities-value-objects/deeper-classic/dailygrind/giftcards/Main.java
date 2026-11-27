package dailygrind.giftcards;

/** The classic Money behaves exactly like the record version. */
public class Main {
    public static void main(String[] args) {
        Money espresso = Money.ofCents(110);
        Money three = espresso.plus(espresso).plus(espresso);
        System.out.println(three);
        System.out.println(three.equals(Money.ofCents(330)));
    }
}
