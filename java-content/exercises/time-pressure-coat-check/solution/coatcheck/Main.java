package coatcheck;

import coatcheck.model.Tag;
import coatcheck.repository.InMemoryTagRepository;
import coatcheck.service.CoatCheck;
import coatcheck.service.NoFreeHookException;
import coatcheck.service.UnknownTagException;

/** The driver: a story of the coat check, one printed line per step, refusals included. */
public final class Main {
    public static void main(String[] args) {
        CoatCheck desk = new CoatCheck(2, new InMemoryTagRepository());
        Tag ana = desk.checkIn("Ana");
        System.out.println("Ana's coat is on hook " + ana.hook());
        Tag ben = desk.checkIn("Ben");
        System.out.println("Ben's coat is on hook " + ben.hook());
        try {
            desk.checkIn("Cy");
        } catch (NoFreeHookException e) {
            System.out.println("Cy turned away: " + e.getMessage());
        }
        System.out.println("Hook " + ana.hook() + " handed back to " + desk.collect(ana.hook()));
        System.out.println("Cy's coat is on hook " + desk.checkIn("Cy").hook());
        try {
            desk.collect(9);
        } catch (UnknownTagException e) {
            System.out.println("Tag 9 refused: " + e.getMessage());
        }
        System.out.println("Free hooks: " + desk.freeHooks());
    }
}
