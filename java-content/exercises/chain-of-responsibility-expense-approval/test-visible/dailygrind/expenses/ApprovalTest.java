package dailygrind.expenses;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Expense approvals")
class ApprovalTest {
    @Test
    @DisplayName("the shift lead approves a $38 milk run")
    void shiftLeadApprovesSmallSupplies() {
        assertEquals("Approved by the shift lead", review(3_800, Category.SUPPLIES));
    }

    @Test
    @DisplayName("the store manager approves a $300 repair")
    void storeManagerApprovesMidSizedExpenses() {
        assertEquals("Approved by the store manager", review(30_000, Category.REPAIRS));
    }

    @Test
    @DisplayName("the regional manager approves a $4,500 espresso machine")
    void regionalManagerApprovesLargeExpenses() {
        assertEquals("Approved by the regional manager", review(450_000, Category.EQUIPMENT));
    }

    @Test
    @DisplayName("an expense over $5,000 is rejected")
    void tooLargeIsRejected() {
        assertEquals("Rejected: nobody can approve $12000.00", review(1_200_000, Category.REPAIRS));
    }

    @Test
    @DisplayName("equipment skips the shift lead, even when it is cheap")
    void equipmentNeedsAManager() {
        assertEquals("Approved by the store manager", review(2_900, Category.EQUIPMENT));
    }

    private static String review(long amountCents, Category category) {
        return ApprovalChain.standard().review(new Expense("test", amountCents, category));
    }
}
