package coatcheck.repository;

import coatcheck.model.Tag;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/** Keeps tags in memory, in a map keyed by hook number. */
public final class InMemoryTagRepository implements TagRepository {
    private final Map<Integer, Tag> byHook = new HashMap<>();

    @Override
    public void save(Tag tag) {
        byHook.put(Objects.requireNonNull(tag, "tag").hook(), tag);
    }

    @Override
    public Optional<Tag> findByHook(int hook) {
        return Optional.ofNullable(byHook.get(hook));
    }

    @Override
    public void delete(int hook) {
        byHook.remove(hook);
    }

    @Override
    public int count() {
        return byHook.size();
    }
}
