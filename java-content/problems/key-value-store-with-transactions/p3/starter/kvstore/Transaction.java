package kvstore;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * One open transaction's undo log: for each key it changed, what that key held before the first
 * change. Keys that did not exist are kept apart, so nothing here is ever null.
 */
final class Transaction {
    private final Map<String, Entry> replaced = new HashMap<>();
    private final Set<String> created = new HashSet<>();

    /** Saves the entry a key held before its first change here; later changes keep the first. */
    void rememberReplaced(String key, Entry before) {
        if (!touched(key)) {
            replaced.put(key, before);
        }
    }

    /** Notes that a key did not exist before its first change here. */
    void rememberCreated(String key) {
        if (!touched(key)) {
            created.add(key);
        }
    }

    /** Puts every key this transaction changed back the way it was. */
    void undo(Map<String, Entry> entries) {
        created.forEach(entries::remove);
        entries.putAll(replaced);
    }

    /** Passes this transaction's saved state to its parent, which keeps anything it saved first. */
    void mergeInto(Transaction parent) {
        created.forEach(parent::rememberCreated);
        replaced.forEach(parent::rememberReplaced);
    }

    private boolean touched(String key) {
        return replaced.containsKey(key) || created.contains(key);
    }
}
