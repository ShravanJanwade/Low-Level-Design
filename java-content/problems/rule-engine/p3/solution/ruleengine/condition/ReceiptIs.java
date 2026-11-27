package ruleengine.condition;

import ruleengine.model.Expense;

/** Met when a receipt is attached, or missing, as asked: "receipt = yes" or "receipt = no". */
record ReceiptIs(boolean attached) implements Condition {
    @Override
    public boolean test(Expense expense) {
        return expense.hasReceipt() == attached;
    }

    @Override
    public String describe() {
        return "receipt = " + (attached ? "yes" : "no");
    }
}
