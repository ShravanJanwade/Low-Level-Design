package ruleengine.condition;

import ruleengine.model.Category;

/** Builds the basic conditions: one question about one field of an expense. */
public final class Conditions {
    private Conditions() {}

    /** Met when the expense is in this category. */
    public static Condition category(Category category) {
        throw new UnsupportedOperationException("Part 1: met when the expense is in this category");
    }

    /** Met when the amount is more than this many cents. */
    public static Condition amountOver(long cents) {
        throw new UnsupportedOperationException("Part 1: met when the amount is more than this");
    }

    /** Met when the amount is less than this many cents. */
    public static Condition amountUnder(long cents) {
        throw new UnsupportedOperationException("Part 1: met when the amount is less than this");
    }

    /** Met when a receipt is attached, for true, or missing, for false. */
    public static Condition receipt(boolean attached) {
        throw new UnsupportedOperationException("Part 1: met when the receipt is there, or missing, as asked");
    }
}
