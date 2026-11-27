package dailygrind.expenses;

/** Builds Daily Grind's approval chain: the only place that knows who comes after whom. */
public final class ApprovalChain {
    private ApprovalChain() {}

    /** The shift lead first, then the store manager, then the regional manager. */
    public static Approver standard() {
        throw new UnsupportedOperationException(
                "Link a ShiftLead, a StoreManager and a RegionalManager, in that order, and return the first");
    }
}
