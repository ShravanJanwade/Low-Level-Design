package coatcheck.repository;

import coatcheck.model.Tag;
import java.util.Optional;

/** Keeps tags in memory, in a map keyed by hook number. */
public final class InMemoryTagRepository implements TagRepository {
    @Override
    public void save(Tag tag) {
        throw new UnsupportedOperationException("Step 1: keep tags in a Map<Integer, Tag> keyed by hook number");
    }

    @Override
    public Optional<Tag> findByHook(int hook) {
        throw new UnsupportedOperationException("Step 1: look the hook up in your map");
    }

    @Override
    public void delete(int hook) {
        throw new UnsupportedOperationException("Step 1: remove the hook from your map");
    }

    @Override
    public int count() {
        throw new UnsupportedOperationException("Step 1: return the size of your map");
    }
}
