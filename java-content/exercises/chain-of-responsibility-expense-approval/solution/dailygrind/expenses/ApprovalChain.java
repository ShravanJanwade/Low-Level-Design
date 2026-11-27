package dailygrind.expenses;

/** Builds Daily Grind's approval chain: the only place that knows who comes after whom. */
public final class ApprovalChain {
    private ApprovalChain() {}

    /** The shift lead first, then the store manager, then the regional manager. */
    public static Approver standard() {
        Approver head = new ShiftLead();
        head.then(new StoreManager()).then(new RegionalManager());
        return head;
    }
}
