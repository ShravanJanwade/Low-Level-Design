package dailygrind.bank;

/** Opens two accounts, moves money from one to the other, and prints both balances. */
public class Main {
    public static void main(String[] args) {
        BankAccount cafe = new BankAccount("Daily Grind", 50_000);
        BankAccount savings = new BankAccount("Daily Grind savings");

        cafe.withdraw(20_000);
        savings.deposit(20_000);

        System.out.println(cafe.owner() + ": " + cafe.balanceCents() + " cents");
        System.out.println(savings.owner() + ": " + savings.balanceCents() + " cents");
    }
}
