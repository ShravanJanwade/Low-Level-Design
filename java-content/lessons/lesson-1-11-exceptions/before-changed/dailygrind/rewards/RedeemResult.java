package dailygrind.rewards;

/** Every way a redemption can end, as codes that each caller must check. */
public enum RedeemResult {
    REDEEMED,
    NOT_ENOUGH_STAMPS,
    FROZEN
}
