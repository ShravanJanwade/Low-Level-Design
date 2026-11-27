package dailygrind.staff;

import java.util.List;

/** Pays the weekly allowance, sells a sandwich, then tries a purchase the card can't cover. */
public class Main {
    public static void main(String[] args) {
        MealCard maya = new MealCard("Maya", 600);
        new WeeklyAllowance().payOut(List.of(maya));
        System.out.println("After the allowance: " + maya.balanceCents());

        StaffTill till = new StaffTill();
        till.charge(maya, 850);
        System.out.println("After a sandwich: " + maya.balanceCents());
        try {
            till.charge(maya, 5_000);
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        System.out.println("Still: " + maya.balanceCents());
    }
}
