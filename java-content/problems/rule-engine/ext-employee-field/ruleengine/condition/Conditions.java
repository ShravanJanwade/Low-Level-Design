package ruleengine.condition;

import ruleengine.model.Category;

/** Builds the basic conditions: one question about one field of an expense. */
public final class Conditions {
    private Conditions() {}

    /** Met when the expense is in this category. */
    public static Condition category(Category category) {
        return new CategoryIs(category);
    }

    /** Met when the amount is more than this many cents. */
    public static Condition amountOver(long cents) {
        return new AmountOver(cents);
    }

    /** Met when the amount is less than this many cents. */
    public static Condition amountUnder(long cents) {
        return new AmountUnder(cents);
    }

    /** Met when this employee made the claim. */
    public static Condition employee(String employee) {
        return new EmployeeIs(employee);
    }

    /** Met when a receipt is attached, for true, or missing, for false. */
    public static Condition receipt(boolean attached) {
        return new ReceiptIs(attached);
    }
}
