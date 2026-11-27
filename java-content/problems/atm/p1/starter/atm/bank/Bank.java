package atm.bank;

/**
 * What an ATM needs from the bank. A card number identifies an account, and the ATM never sees the account itself.
 * Amounts are in cents. Leave this file as it is.
 */
public interface Bank {
    /** Whether the PIN is right for the card. False for an unknown card too, so a wrong guess learns nothing. */
    boolean verifyPin(String cardNumber, String pin);

    /** The balance of the card's account. */
    long balance(String cardNumber);

    /** Takes the amount from the card's account, or throws an exception that says why not and changes nothing. */
    void withdraw(String cardNumber, long cents);

    /** Adds the amount to the card's account. */
    void deposit(String cardNumber, long cents);
}
