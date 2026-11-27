package ruleengine;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import ruleengine.engine.RuleBook;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.parse.RuleFormatException;
import ruleengine.parse.RuleParser;
import ruleengine.rule.CategoryLimitRule;
import ruleengine.rule.Rule;

/** Runs every part: rules read from text, a new kind of rule, and an explanation for each decision. */
public final class Main {
    static final String RULES = """
            # name; priority; decision; condition
            small; 10; APPROVE; amount < 1000
            big-meal; 50; REVIEW; category = MEALS AND amount > 7500
            no-receipt; 100; REJECT; receipt = no AND amount > 2500
            big-trip; 40; REVIEW; category = TRAVEL AND amount > 30000 OR category = LODGING AND amount > 30000
            """;

    public static void main(String[] args) {
        List<Rule> rules = new ArrayList<>(RuleParser.parse(RULES));
        rules.add(new CategoryLimitRule("category-limits", 30,
                Map.of(Category.OFFICE, 4000L, Category.TRAVEL, 50000L), Decision.REVIEW));
        RuleEngine engine = new RuleEngine(rules, Decision.APPROVE);
        System.out.println("Loaded 4 rules from text, plus a category limit rule");
        for (Expense expense : expenses()) {
            Outcome outcome = engine.evaluate(expense);
            System.out.println(describe(expense) + ": " + outcome.decision() + ", " + outcome.explanation());
        }
        try {
            RuleParser.parse("small; 10; APPROVE; amount < 1000\nbig-meal; high; REVIEW; category = MEALS");
        } catch (RuleFormatException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }

        RuleBook book = new RuleBook(RULES, Decision.APPROVE);
        Expense lunch = new Expense("E7", "Gus", Category.MEALS, 6000, true);
        System.out.println("E7 before the reload: " + book.evaluate(lunch).explanation());
        book.reload(RULES.replace("amount > 7500", "amount > 5000"));
        System.out.println("E7 after the reload: " + book.evaluate(lunch).explanation());
    }

    static List<Expense> expenses() {
        return List.of(
                new Expense("E1", "Ana", Category.MEALS, 9240, true),
                new Expense("E2", "Ben", Category.OFFICE, 3000, false),
                new Expense("E3", "Chen", Category.TRAVEL, 62000, true),
                new Expense("E4", "Dina", Category.OFFICE, 4500, true),
                new Expense("E5", "Eli", Category.MEALS, 800, false),
                new Expense("E6", "Fay", Category.LODGING, 12000, true));
    }

    static String describe(Expense expense) {
        return String.format("%s %s %s %d.%02d %s", expense.id(), expense.employee(), expense.category(),
                expense.amountCents() / 100, expense.amountCents() % 100, expense.hasReceipt() ? "with receipt" : "no receipt");
    }
}
