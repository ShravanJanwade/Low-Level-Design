package coatcheck.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;

import coatcheck.model.Tag;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The in-memory repository on its own: save, find, delete and count. */
@DisplayName("The in-memory tag repository")
class InMemoryTagRepositoryHiddenTest {
    private final InMemoryTagRepository repository = new InMemoryTagRepository();

    @Test
    @DisplayName("finds a saved tag by its hook")
    void findsASavedTag() {
        Tag tag = new Tag(4, "Ana");
        repository.save(tag);

        assertEquals(Optional.of(tag), repository.findByHook(4));
    }

    @Test
    @DisplayName("finds nothing on a hook it never saw")
    void findsNothing() {
        assertEquals(Optional.empty(), repository.findByHook(7));
    }

    @Test
    @DisplayName("forgets a deleted tag")
    void forgetsADeletedTag() {
        repository.save(new Tag(4, "Ana"));

        repository.delete(4);

        assertEquals(Optional.empty(), repository.findByHook(4));
    }

    @Test
    @DisplayName("counts the tags it holds")
    void countsTags() {
        repository.save(new Tag(1, "Ana"));
        repository.save(new Tag(2, "Ben"));

        assertEquals(2, repository.count());
    }
}
