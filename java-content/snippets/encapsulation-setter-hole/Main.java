public class Main {
    static final class Card {
        private long balance;

        Card(long opening) {
            balance = opening;
        }

        void spend(long cents) {
            if (cents > balance) {
                throw new IllegalArgumentException("not enough");
            }
            balance -= cents;
        }

        void setBalance(long balance) {
            this.balance = balance;
        }

        long balance() {
            return balance;
        }
    }

    public static void main(String[] args) {
        Card card = new Card(500);
        try {
            card.spend(800);
        } catch (IllegalArgumentException e) {
            System.out.println("spend refused");
        }
        card.setBalance(card.balance() - 800);
        System.out.println(card.balance());
    }
}
