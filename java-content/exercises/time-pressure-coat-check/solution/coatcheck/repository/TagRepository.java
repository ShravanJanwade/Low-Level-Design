package coatcheck.repository;

import coatcheck.model.Tag;
import java.util.Optional;

/** Where the tags of the coats on the hooks live. A test, or a database later, can supply another one. */
public interface TagRepository {
    /** Stores the tag, replacing any tag on the same hook. */
    void save(Tag tag);

    /** The tag of the coat on this hook, or empty when the hook is free. */
    Optional<Tag> findByHook(int hook);

    /** Forgets the tag on this hook; does nothing when the hook is already free. */
    void delete(int hook);

    /** How many tags are stored, which is how many hooks are taken. */
    int count();
}
