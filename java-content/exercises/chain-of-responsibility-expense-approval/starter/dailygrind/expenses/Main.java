package dailygrind.expenses;

import java.util.List;

/** Sends four expenses through the approval chain. */
public class Main {
    public static void main(String[] args) {
        Approver chain = ApprovalChain.standard();
        List<Expense> expenses = List.of(
                new Expense("milk run", 3_800, Category.SUPPLIES),
                new Expense("grinder burrs", 2_900, Category.EQUIPMENT),
                new Expense("espresso machine", 450_000, Category.EQUIPMENT),
                new Expense("shop refit", 1_200_000, Category.REPAIRS));
        for (Expense expense : expenses) {
            System.out.println(expense.description() + " (" + expense.dollars() + "): " + chain.review(expense));
        }
    }
}
