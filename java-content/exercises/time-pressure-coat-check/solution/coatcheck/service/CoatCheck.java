package coatcheck.service;

import coatcheck.model.Tag;
import coatcheck.repository.TagRepository;
import java.util.Objects;

/** A coat check with numbered hooks: hangs each coat on the lowest free hook and hands it back for its tag. */
public final class CoatCheck {
    private final int hooks;
    private final TagRepository tags;

    public CoatCheck(int hooks, TagRepository tags) {
        if (hooks < 1) {
            throw new IllegalArgumentException("a coat check needs at least one hook: " + hooks);
        }
        this.hooks = hooks;
        this.tags = Objects.requireNonNull(tags, "tags");
    }

    /** Hangs the guest's coat on the lowest-numbered free hook and returns their tag. */
    public Tag checkIn(String guest) {
        if (guest == null || guest.isBlank()) {
            throw new IllegalArgumentException("a guest name is required");
        }
        for (int hook = 1; hook <= hooks; hook++) {
            if (tags.findByHook(hook).isEmpty()) {
                Tag tag = new Tag(hook, guest);
                tags.save(tag);
                return tag;
            }
        }
        throw new NoFreeHookException(hooks);
    }

    /** Hands back the coat on this hook, returning the guest's name, and frees the hook. */
    public String collect(int hook) {
        Tag tag = tags.findByHook(hook).orElseThrow(() -> new UnknownTagException(hook));
        tags.delete(hook);
        return tag.guest();
    }

    /** How many hooks are free right now. */
    public int freeHooks() {
        return hooks - tags.count();
    }
}
