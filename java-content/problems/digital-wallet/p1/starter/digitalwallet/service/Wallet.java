package digitalwallet.service;

import digitalwallet.model.Deposit;
import digitalwallet.model.Transfer;
import java.time.Clock;

/** The wallet: opens accounts, adds money from outside and moves it between accounts, all in cents. */
public final class Wallet {

    public Wallet(Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the clock and start with no accounts");
    }

    /** Opens an empty account for the owner and returns its id: "A1", then "A2" and so on. */
    public String openAccount(String owner) {
        throw new UnsupportedOperationException("Part 1: open an empty account and return its id");
    }

    public String owner(String accountId) {
        throw new UnsupportedOperationException("Part 1: return the name the account was opened for");
    }

    /** Adds money from outside the wallet, such as from a bank card, to the account. */
    public Deposit addMoney(String accountId, long amountCents) {
        throw new UnsupportedOperationException("Part 1: add the money and return the deposit");
    }

    /** Moves money from one account to another, or throws and changes nothing. */
    public Transfer transfer(String fromAccountId, String toAccountId, long amountCents) {
        throw new UnsupportedOperationException("Part 1: move the money and return the transfer");
    }

    public long balance(String accountId) {
        throw new UnsupportedOperationException("Part 1: return the account's balance in cents");
    }
}
