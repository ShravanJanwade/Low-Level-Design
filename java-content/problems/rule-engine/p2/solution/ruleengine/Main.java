package ruleengine;

import java.util.List;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.parse.RuleFormatException;
import ruleengine.parse.RuleParser;

/** Runs parts 1 and 2: the expense rules are now read from text, then applied by priority to five claims. */
public final class Main {
    static final String RULES = """
            # name; priority; decision; condition
            small; 10; APPROVE; amount < 1000
            big-meal; 50; REVIEW; category = MEALS AND amount > 7500
            no-receipt; 100; REJECT; receipt = no AND amount > 2500
            big-trip; 40; REVIEW; category = TRAVEL AND amount > 30000 OR category = LODGING AND amount > 30000
            """;

    public static void main(String[] args) {
        RuleEngine engine = new RuleEngine(RuleParser.parse(RULES), Decision.APPROVE);
        System.out.println("Loaded the rules from text");
        for (Expense expense : expenses()) {
            Outcome outcome = engine.evaluate(expense);
            System.out.println(describe(expense) + ": " + outcome.decision() + " by "
                    + outcome.ruleName().orElse("the default"));
        }
        try {
            RuleParser.parse("small; 10; APPROVE; amount < 1000\nbig-meal; high; REVIEW; category = MEALS");
        } catch (RuleFormatException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    static List<Expense> expenses() {
        return List.of(
                new Expense("E1", "Ana", Category.MEALS, 9240, true),
                new Expense("E2", "Ben", Category.OFFICE, 3000, false),
                new Expense("E3", "Chen", Category.TRAVEL, 62000, true),
                new Expense("E4", "Dina", Category.OFFICE, 4500, true),
                new Expense("E5", "Eli", Category.MEALS, 800, false));
    }

    static String describe(Expense expense) {
        return String.format("%s %s %s %d.%02d %s", expense.id(), expense.employee(), expense.category(),
                expense.amountCents() / 100, expense.amountCents() % 100, expense.hasReceipt() ? "with receipt" : "no receipt");
    }
}
