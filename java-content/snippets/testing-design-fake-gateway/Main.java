import java.util.ArrayList;
import java.util.List;

public class Main {
    interface Gateway {
        String charge(long cents);
    }

    static final class FakeGateway implements Gateway {
        private final List<Long> charges = new ArrayList<>();
        private boolean declineNext;

        void declineNextCharge() {
            declineNext = true;
        }

        @Override
        public String charge(long cents) {
            if (declineNext) {
                declineNext = false;
                throw new IllegalStateException("declined");
            }
            charges.add(cents);
            return "F-" + charges.size();
        }
    }

    static String pay(Gateway gateway, long cents) {
        try {
            return "paid " + gateway.charge(cents);
        } catch (IllegalStateException e) {
            return "declined";
        }
    }

    public static void main(String[] args) {
        FakeGateway fake = new FakeGateway();
        System.out.println(pay(fake, 450));
        fake.declineNextCharge();
        System.out.println(pay(fake, 300));
        System.out.println(pay(fake, 250));
        System.out.println(fake.charges);
    }
}
