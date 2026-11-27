package dailygrind.checkout;

import java.util.ArrayList;
import java.util.List;

/** A fake PaymentGateway for tests: no card and no network, and it declines when told to. */
public class FakeGateway implements PaymentGateway {
    private final List<Long> charges = new ArrayList<>();
    private final List<String> refunds = new ArrayList<>();
    private boolean declineNext;

    public void declineNextCharge() {
        declineNext = true;
    }

    @Override
    public String charge(long cents) {
        if (declineNext) {
            declineNext = false;
            throw new PaymentDeclinedException("Declined by the test");
        }
        charges.add(cents);
        return "FAKE-" + charges.size();
    }

    @Override
    public void refund(String reference, long cents) {
        refunds.add(reference);
    }

    public List<Long> charges() {
        return List.copyOf(charges);
    }

    public List<String> refunds() {
        return List.copyOf(refunds);
    }
}
