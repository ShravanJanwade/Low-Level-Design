package ruleengine.condition;

import ruleengine.model.Expense;

/** Met when the amount is more than a number of cents: "amount > 7500". */
record AmountOver(long cents) implements Condition {
    @Override
    public boolean test(Expense expense) {
        return expense.amountCents() > cents;
    }

    @Override
    public String describe() {
        return "amount > " + cents;
    }
}
