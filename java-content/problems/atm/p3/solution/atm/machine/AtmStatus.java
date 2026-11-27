package atm.machine;

/** Where a customer's session stands. Leave this file as it is. */
public enum AtmStatus {
    /** No card inside. */
    IDLE,
    /** A card is inside, and its PIN is not checked yet. */
    CARD_INSERTED,
    /** The PIN was right, so money can move. */
    AUTHENTICATED
}
