package ruleengine.condition;

import ruleengine.model.Expense;

/** Met when the amount is less than a number of cents: "amount < 1000". */
record AmountUnder(long cents) implements Condition {
    @Override
    public boolean test(Expense expense) {
        return expense.amountCents() < cents;
    }

    @Override
    public String describe() {
        return "amount < " + cents;
    }
}
