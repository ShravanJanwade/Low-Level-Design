package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Category;

/** Builds the basic conditions: one question about one field of an expense. */
public final class Conditions {
    private Conditions() {}

    /** Met when the expense is in this category. */
    public static Condition category(Category category) {
        Objects.requireNonNull(category, "category");
        return expense -> expense.category() == category;
    }

    /** Met when the amount is more than this many cents. */
    public static Condition amountOver(long cents) {
        return expense -> expense.amountCents() > cents;
    }

    /** Met when the amount is less than this many cents. */
    public static Condition amountUnder(long cents) {
        return expense -> expense.amountCents() < cents;
    }

    /** Met when a receipt is attached, for true, or missing, for false. */
    public static Condition receipt(boolean attached) {
        return expense -> expense.hasReceipt() == attached;
    }
}
