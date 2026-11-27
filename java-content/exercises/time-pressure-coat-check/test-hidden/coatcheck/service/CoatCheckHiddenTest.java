package coatcheck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import coatcheck.model.Tag;
import coatcheck.repository.InMemoryTagRepository;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The edge cases: a full desk, unknown and reused tags, and bad input. */
@DisplayName("The coat check's edge cases")
class CoatCheckHiddenTest {
    private static CoatCheck deskWith(int hooks) {
        return new CoatCheck(hooks, new InMemoryTagRepository());
    }

    @Test
    @DisplayName("refuses a check-in when every hook is taken")
    void refusesWhenFull() {
        CoatCheck desk = deskWith(1);
        desk.checkIn("Ana");

        assertThrows(NoFreeHookException.class, () -> desk.checkIn("Ben"));
    }

    @Test
    @DisplayName("a refused check-in leaves the coats where they were")
    void refusedCheckInChangesNothing() {
        CoatCheck desk = deskWith(1);
        desk.checkIn("Ana");

        assertThrows(NoFreeHookException.class, () -> desk.checkIn("Ben"));

        assertEquals("Ana", desk.collect(1));
    }

    @Test
    @DisplayName("hands out hooks from 1 up to the number of hooks, and no further")
    void hooksRunFromOne() {
        CoatCheck desk = deskWith(3);

        List<Integer> hooks = List.of(desk.checkIn("A").hook(), desk.checkIn("B").hook(), desk.checkIn("C").hook());

        assertEquals(List.of(1, 2, 3), hooks);
        assertThrows(NoFreeHookException.class, () -> desk.checkIn("D"));
    }

    @Test
    @DisplayName("refuses to collect from a hook that never held a coat")
    void refusesAnEmptyHook() {
        CoatCheck desk = deskWith(2);

        assertThrows(UnknownTagException.class, () -> desk.collect(2));
    }

    @Test
    @DisplayName("refuses to hand the same coat back twice")
    void refusesASecondCollect() {
        CoatCheck desk = deskWith(2);
        Tag tag = desk.checkIn("Ana");
        desk.collect(tag.hook());

        assertThrows(UnknownTagException.class, () -> desk.collect(tag.hook()));
    }

    @Test
    @DisplayName("rejects a guest with a blank name")
    void rejectsABlankName() {
        CoatCheck desk = deskWith(2);

        assertThrows(IllegalArgumentException.class, () -> desk.checkIn("   "));
    }

    @Test
    @DisplayName("rejects a guest with no name at all")
    void rejectsANullName() {
        CoatCheck desk = deskWith(2);

        assertThrows(IllegalArgumentException.class, () -> desk.checkIn(null));
    }

    @Test
    @DisplayName("rejects a coat check with no hooks")
    void rejectsNoHooks() {
        assertThrows(IllegalArgumentException.class, () -> deskWith(0));
    }

    @Test
    @DisplayName("an empty coat check has every hook free")
    void startsEmpty() {
        assertEquals(4, deskWith(4).freeHooks());
    }
}
