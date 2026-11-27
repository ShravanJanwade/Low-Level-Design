package atm;

import atm.machine.Banknotes;
import atm.machine.CashDispenser;
import atm.machine.Denomination;
import java.util.Map;

/** The smarter-chain extension: amounts that taking the largest notes first would miss can still be paid. */
public final class Main {
    public static void main(String[] args) {
        CashDispenser cash = new CashDispenser(new Banknotes(Map.of(Denomination.FIFTY, 1, Denomination.TWENTY, 3)));
        System.out.println("Loaded: " + cash.notesLeft());
        System.out.println("$60.00: " + cash.plan(6_000).map(Banknotes::toString).orElse("cannot be made"));
        System.out.println("$110.00: " + cash.plan(11_000).map(Banknotes::toString).orElse("cannot be made"));
        System.out.println("$30.00: " + cash.plan(3_000).map(Banknotes::toString).orElse("cannot be made"));
    }
}
