public class Main {
    static final class Purse {
        private long cents;

        Purse(long cents) {
            this.cents = cents;
        }

        long cents() {
            return cents;
        }

        void take(long amount) {
            if (amount > cents) {
                throw new IllegalStateException("short by " + (amount - cents));
            }
            cents -= amount;
        }
    }

    static final class Customer {
        private final Purse card = new Purse(300);
        private final Purse cash = new Purse(500);

        void pay(long amount) {
            long fromCard = Math.min(card.cents(), amount);
            card.take(fromCard);
            cash.take(amount - fromCard);
        }

        String balances() {
            return card.cents() + " " + cash.cents();
        }
    }

    public static void main(String[] args) {
        Customer ana = new Customer();
        ana.pay(450);
        System.out.println(ana.balances());
        try {
            ana.pay(400);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(ana.balances());
    }
}
