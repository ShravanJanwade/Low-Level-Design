package dailygrind.transfers;

import java.util.Objects;

/** Moves credit between gift cards. Right for one transfer at a time; two crossing ones deadlock. */
public final class CardTransfers {
    private final FraudCheck fraudCheck;

    public CardTransfers(FraudCheck fraudCheck) {
        this.fraudCheck = Objects.requireNonNull(fraudCheck, "fraudCheck");
    }

    /** Moves cents from one card to another, or throws TransferRefusedException and changes nothing. */
    public void transfer(GiftCard from, GiftCard to, long cents) {
        synchronized (from) {
            if (!fraudCheck.allows(from, cents)) {
                throw new TransferRefusedException("the fraud check stopped this transfer");
            }
            synchronized (to) {
                from.withdraw(cents);
                to.deposit(cents);
            }
        }
    }
}
