package coatcheck.service;

import coatcheck.model.Tag;
import coatcheck.repository.TagRepository;

/** A coat check with numbered hooks: hangs each coat on the lowest free hook and hands it back for its tag. */
public final class CoatCheck {
    private final int hooks;
    private final TagRepository tags;

    public CoatCheck(int hooks, TagRepository tags) {
        this.hooks = hooks;
        this.tags = tags;
    }

    /** Hangs the guest's coat on the lowest-numbered free hook and returns their tag. */
    public Tag checkIn(String guest) {
        throw new UnsupportedOperationException("Step 2: take the lowest free hook, save a Tag for it and return the tag");
    }

    /** Hands back the coat on this hook, returning the guest's name, and frees the hook. */
    public String collect(int hook) {
        throw new UnsupportedOperationException("Step 2: find the tag, delete it and return the guest's name");
    }

    /** How many hooks are free right now. */
    public int freeHooks() {
        throw new UnsupportedOperationException("Step 2: the number of hooks minus the tags in the repository");
    }
}
