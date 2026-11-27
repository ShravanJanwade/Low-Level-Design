package digitalwallet.strategy;

/** Decides whether an account may send this much. The wallet asks while the paying account is locked. */
@FunctionalInterface
public interface TransferLimit {
    boolean allows(String accountId, long amountCents);

    /** No limit at all: the wallet before this rule arrived. */
    static TransferLimit none() {
        return (accountId, amountCents) -> true;
    }
}
