public class Main {
    interface PaymentMethod {
        boolean charge(long cents);
    }

    static final class CashPayment implements PaymentMethod {
        private final long handedOverCents;

        CashPayment(long handedOverCents) {
            this.handedOverCents = handedOverCents;
        }

        @Override
        public boolean charge(long cents) {
            return handedOverCents >= cents;
        }
    }

    public static void main(String[] args) {
        long total = 2 * 450 + 325;
        PaymentMethod exact = new CashPayment(1_225);
        PaymentMethod tooLittle = new CashPayment(1_200);
        System.out.println(total);
        System.out.println(exact.charge(total));
        System.out.println(tooLittle.charge(total));
    }
}
