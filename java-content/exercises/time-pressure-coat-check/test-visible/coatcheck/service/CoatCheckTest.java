package coatcheck.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import coatcheck.model.Tag;
import coatcheck.repository.InMemoryTagRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The core flow: check coats in, collect them, and count the free hooks. */
@DisplayName("The coat check's core flow")
class CoatCheckTest {
    private final CoatCheck desk = new CoatCheck(3, new InMemoryTagRepository());

    @Test
    @DisplayName("checking in gives each guest the lowest free hook")
    void lowestFreeHook() {
        Tag ana = desk.checkIn("Ana");
        Tag ben = desk.checkIn("Ben");

        assertEquals(new Tag(1, "Ana"), ana);
        assertEquals(new Tag(2, "Ben"), ben);
    }

    @Test
    @DisplayName("collecting a coat returns the guest's name")
    void collectReturnsTheGuest() {
        Tag tag = desk.checkIn("Ana");

        String guest = desk.collect(tag.hook());

        assertEquals("Ana", guest);
    }

    @Test
    @DisplayName("a collected coat frees its hook for the next guest")
    void collectFreesTheHook() {
        desk.checkIn("Ana");
        desk.checkIn("Ben");

        desk.collect(1);
        Tag cy = desk.checkIn("Cy");

        assertEquals(1, cy.hook());
    }

    @Test
    @DisplayName("each check-in takes one free hook")
    void checkInTakesAHook() {
        desk.checkIn("Ana");
        desk.checkIn("Ben");

        assertEquals(1, desk.freeHooks());
    }

    @Test
    @DisplayName("collecting a coat gives its hook back")
    void collectGivesTheHookBack() {
        desk.checkIn("Ana");
        desk.checkIn("Ben");

        desk.collect(2);

        assertEquals(2, desk.freeHooks());
    }
}
