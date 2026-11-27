import java.util.ArrayList;
import java.util.List;

public class Main {
    static final class CoinSlot {
        private final int coinCents;
        private CoinSlot next;

        CoinSlot(int coinCents) {
            this.coinCents = coinCents;
        }

        CoinSlot then(CoinSlot next) {
            this.next = next;
            return next;
        }

        void dispense(int cents, List<String> out) {
            int coins = cents / coinCents;
            if (coins > 0) {
                out.add(coinCents + "c x" + coins);
            }
            int rest = cents - coins * coinCents;
            if (rest > 0 && next != null) {
                next.dispense(rest, out);
            }
        }
    }

    static String change(CoinSlot head, int cents) {
        List<String> out = new ArrayList<>();
        head.dispense(cents, out);
        return String.join(", ", out);
    }

    public static void main(String[] args) {
        CoinSlot till = new CoinSlot(25);
        till.then(new CoinSlot(10)).then(new CoinSlot(5)).then(new CoinSlot(1));
        CoinSlot mixedUp = new CoinSlot(10);
        mixedUp.then(new CoinSlot(25)).then(new CoinSlot(5)).then(new CoinSlot(1));
        System.out.println(change(till, 65));
        System.out.println(change(mixedUp, 65));
    }
}
