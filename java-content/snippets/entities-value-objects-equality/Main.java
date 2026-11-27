public class Main {
    record Money(long cents) {}

    static final class Card {
        private final String number;
        private Money balance;

        Card(String number, Money balance) {
            this.number = number;
            this.balance = balance;
        }

        void spend(Money amount) {
            balance = new Money(balance.cents() - amount.cents());
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof Card card && number.equals(card.number);
        }

        @Override
        public int hashCode() {
            return number.hashCode();
        }
    }

    public static void main(String[] args) {
        Money a = new Money(500);
        Money b = new Money(500);
        System.out.println(a.equals(b));
        System.out.println(a == b);

        Card card = new Card("G-1", a);
        Card sameNumber = new Card("G-1", new Money(900));
        System.out.println(card.equals(sameNumber));

        card.spend(new Money(200));
        System.out.println(a.cents());
    }
}
