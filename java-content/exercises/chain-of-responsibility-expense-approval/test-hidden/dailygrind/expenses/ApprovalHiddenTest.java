package dailygrind.expenses;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Expense approvals, hidden cases")
class ApprovalHiddenTest {
    @Test
    @DisplayName("the shift lead's limit includes exactly $50")
    void shiftLeadLimitIsInclusive() {
        assertEquals("Approved by the shift lead", review(5_000, Category.SUPPLIES));
    }

    @Test
    @DisplayName("one cent over $50 goes to the store manager")
    void justOverTheShiftLeadLimit() {
        assertEquals("Approved by the store manager", review(5_001, Category.SUPPLIES));
    }

    @Test
    @DisplayName("the store manager's limit includes exactly $500")
    void storeManagerLimitIsInclusive() {
        assertEquals("Approved by the store manager", review(50_000, Category.REPAIRS));
    }

    @Test
    @DisplayName("one cent over $500 goes to the regional manager")
    void justOverTheStoreManagerLimit() {
        assertEquals("Approved by the regional manager", review(50_001, Category.REPAIRS));
    }

    @Test
    @DisplayName("the regional manager's limit includes exactly $5,000, and a cent more is rejected")
    void regionalManagerLimit() {
        assertEquals("Approved by the regional manager", review(500_000, Category.EQUIPMENT));
        assertEquals("Rejected: nobody can approve $5000.01", review(500_001, Category.EQUIPMENT));
    }

    private static String review(long amountCents, Category category) {
        return ApprovalChain.standard().review(new Expense("test", amountCents, category));
    }
}
