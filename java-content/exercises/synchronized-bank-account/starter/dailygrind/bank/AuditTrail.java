package dailygrind.bank;

/** The bank's audit trail. A report can be slow, so never call it while holding the account's lock. */
public interface AuditTrail {
    void report(String change);
}
